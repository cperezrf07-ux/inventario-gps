
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  ScrollView
} from 'react-native';

import { db } from './firebase';

import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc
} from 'firebase/firestore';

export default function App() {
  const [productos, setProductos] = useState([]);
  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [proveedor, setProveedor] = useState('');
  const [unidades, setUnidades] = useState('');
  const [editando, setEditando] = useState(null);

  // Conexión y consulta en tiempo real con Firebase
  useEffect(() => {
    const referencia = collection(db, 'productos');

    const cancelar = onSnapshot(referencia, (snapshot) => {
      const datos = snapshot.docs.map((documento) => {
        const data = documento.data();

        return {
          id: documento.id,
          codigo: data.codigo ?? data.Codigo ?? data.Código ?? '',
          nombre: data.nombre ?? data.Nombre ?? '',
          precio: Number(data.precio ?? data.Precio ?? 0),
          proveedor: data.proveedor ?? data.Proveedor ?? '',
          unidades: Number(
            data.unidades ?? data['No. unidades'] ?? data.Unidades ?? 0
          )
        };
      });

      setProductos(datos);
    }, (error) => {
      Alert.alert('Error de Firebase', error.message);
    });

    return () => cancelar();
  }, []);

  const limpiarFormulario = () => {
    setCodigo('');
    setNombre('');
    setPrecio('');
    setProveedor('');
    setUnidades('');
    setEditando(null);
  };

  // Registrar o actualizar producto
  const guardarProducto = async () => {
    if (!codigo.trim() || !nombre.trim() || !precio.trim() ||
        !proveedor.trim() || !unidades.trim()) {
      Alert.alert('Aviso', 'Completa todos los campos.');
      return;
    }

    if (
      !Number.isFinite(Number(precio)) ||
      !Number.isInteger(Number(unidades)) ||
      Number(precio) < 0 ||
      Number(unidades) < 0
    ) {
      Alert.alert('Aviso', 'Verifica el precio y las unidades.');
      return;
    }

    const producto = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      precio: Number(precio),
      proveedor: proveedor.trim(),
      unidades: Number(unidades)
    };

    try {
      if (editando) {
        await updateDoc(doc(db, 'productos', editando), producto);
        Alert.alert('Correcto', 'Producto actualizado en Firebase.');
      } else {
        const duplicado = productos.some(
          (item) => item.codigo === producto.codigo
        );

        if (duplicado) {
          Alert.alert('Aviso', 'Este código ya está registrado.');
          return;
        }

        await addDoc(collection(db, 'productos'), producto);
        Alert.alert('Correcto', 'Producto guardado en Firebase.');
      }

      limpiarFormulario();

    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  // Cargar producto para edición
  const editarProducto = (producto) => {
    setCodigo(producto.codigo);
    setNombre(producto.nombre);
    setPrecio(String(producto.precio));
    setProveedor(producto.proveedor);
    setUnidades(String(producto.unidades));
    setEditando(producto.id);
  };

  // Eliminar producto
  const eliminarProducto = (id) => {
    Alert.alert(
      'Eliminar producto',
      '¿Deseas eliminar este registro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'productos', id));
              Alert.alert('Correcto', 'Producto eliminado.');
              if (editando === id) limpiarFormulario();
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          }
        }
      ]
    );
  };

  const totalUnidades = productos.reduce(
    (total, item) => total + item.unidades, 0
  );

  const valorInventario = productos.reduce(
    (total, item) => total + item.precio * item.unidades, 0
  );

  const renderProducto = ({ item }) => (
    <View style={styles.producto}>
      <View style={styles.productoHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.productoNombre}>{item.nombre}</Text>
          <Text style={styles.productoCodigo}>
            Código: {item.codigo}
          </Text>
        </View>
        <Text style={styles.stock}>
          {item.unidades} unidades
        </Text>
      </View>

      <Text style={styles.detalle}>
        Proveedor: {item.proveedor}
      </Text>

      <Text style={styles.detalle}>
        Precio: ${item.precio.toFixed(2)}
      </Text>

      <View style={styles.botonesProducto}>
        <TouchableOpacity
          style={styles.botonEditar}
          onPress={() => editarProducto(item)}
        >
          <Text style={styles.textoBoton}>Editar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botonEliminar}
          onPress={() => eliminarProducto(item.id)}
        >
          <Text style={styles.textoBoton}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.contenedor}>
      <StatusBar backgroundColor="#10243A" barStyle="light-content" />

      <View style={styles.encabezado}>
        <Text style={styles.logo}>GPS</Text>
        <View>
          <Text style={styles.titulo}>INVENTARIO GPS</Text>
          <Text style={styles.subtitulo}>Gestión de equipos</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.resumen}>
          <View style={styles.tarjeta}>
            <Text style={styles.numero}>{productos.length}</Text>
            <Text style={styles.etiqueta}>Productos</Text>
          </View>

          <View style={styles.tarjeta}>
            <Text style={styles.numero}>{totalUnidades}</Text>
            <Text style={styles.etiqueta}>Unidades</Text>
          </View>
        </View>

        <View style={styles.valorCard}>
          <Text style={styles.valorTitulo}>Valor del inventario</Text>
          <Text style={styles.valorNumero}>
            ${valorInventario.toLocaleString('es-MX', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </Text>
        </View>

        <View style={styles.formulario}>
          <Text style={styles.seccionTitulo}>
            {editando ? 'Editar equipo' : 'Registrar equipo'}
          </Text>

          <Text style={styles.label}>Código</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. GPS001"
            value={codigo}
            onChangeText={setCodigo}
          />

          <Text style={styles.label}>Nombre del equipo</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Rastreador GPS"
            value={nombre}
            onChangeText={setNombre}
          />

          <Text style={styles.label}>Precio</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. 1500"
            value={precio}
            onChangeText={setPrecio}
            keyboardType="decimal-pad"
          />

          <Text style={styles.label}>Proveedor</Text>
          <TextInput
            style={styles.input}
            placeholder="Nombre del proveedor"
            value={proveedor}
            onChangeText={setProveedor}
          />

          <Text style={styles.label}>Número de unidades</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. 25"
            value={unidades}
            onChangeText={setUnidades}
            keyboardType="number-pad"
          />

          <TouchableOpacity
            style={styles.botonGuardar}
            onPress={guardarProducto}
          >
            <Text style={styles.guardarTexto}>
              {editando ? 'Actualizar equipo' : 'Guardar equipo'}
            </Text>
          </TouchableOpacity>

          {editando && (
            <TouchableOpacity
              style={styles.botonCancelar}
              onPress={limpiarFormulario}
            >
              <Text style={styles.cancelarTexto}>
                Cancelar edición
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.lista}>
          <Text style={styles.seccionTitulo}>
            Equipos registrados
          </Text>

          {productos.length === 0 ? (
            <View style={styles.vacio}>
              <Text style={styles.vacioTitulo}>
                Inventario vacío
              </Text>
              <Text style={styles.vacioTexto}>
                Registra tu primer equipo GPS.
              </Text>
            </View>
          ) : (
            <FlatList
              data={productos}
              renderItem={renderProducto}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>

        <Text style={styles.pie}>
          Sistema de Inventario GPS | 2026
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F2F5F9'
  },
  encabezado: {
    backgroundColor: '#10243A',
    padding: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14
  },
  logo: {
    backgroundColor: '#1C8ADB',
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    padding: 12,
    borderRadius: 12
  },
  titulo: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold'
  },
  subtitulo: {
    color: '#B8C9D9',
    fontSize: 12,
    marginTop: 3
  },
  resumen: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingTop: 18,
    gap: 12
  },
  tarjeta: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 12,
    elevation: 2
  },
  numero: {
    color: '#1676B9',
    fontSize: 25,
    fontWeight: 'bold'
  },
  etiqueta: {
    color: '#65758B',
    marginTop: 5,
    fontSize: 12
  },
  valorCard: {
    backgroundColor: '#1676B9',
    margin: 15,
    padding: 18,
    borderRadius: 12
  },
  valorTitulo: {
    color: '#FFFFFF',
    fontSize: 13
  },
  valorNumero: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 7
  },
  formulario: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 15,
    padding: 18,
    borderRadius: 12,
    elevation: 2
  },
  seccionTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10243A',
    marginBottom: 15
  },
  label: {
    color: '#34465A',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 10
  },
  input: {
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#DCE3EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 46,
    color: '#10243A'
  },
  botonGuardar: {
    backgroundColor: '#1676B9',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20
  },
  guardarTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15
  },
  botonCancelar: {
    padding: 12,
    alignItems: 'center'
  },
  cancelarTexto: {
    color: '#64748B'
  },
  lista: {
    margin: 15
  },
  producto: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    elevation: 2
  },
  productoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  productoNombre: {
    color: '#10243A',
    fontSize: 16,
    fontWeight: 'bold'
  },
  productoCodigo: {
    color: '#718096',
    fontSize: 12,
    marginTop: 4
  },
  stock: {
    color: '#1676B9',
    fontWeight: 'bold',
    fontSize: 12
  },
  detalle: {
    color: '#526174',
    fontSize: 13,
    marginTop: 9
  },
  botonesProducto: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15
  },
  botonEditar: {
    backgroundColor: '#1676B9',
    padding: 10,
    borderRadius: 7,
    flex: 1,
    alignItems: 'center'
  },
  botonEliminar: {
    backgroundColor: '#D94B4B',
    padding: 10,
    borderRadius: 7,
    flex: 1,
    alignItems: 'center'
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  },
  vacio: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 10,
    alignItems: 'center'
  },
  vacioTitulo: {
    color: '#10243A',
    fontSize: 16,
    fontWeight: 'bold'
  },
  vacioTexto: {
    color: '#718096',
    textAlign: 'center',
    marginTop: 8,
    fontSize: 13
  },
  pie: {
    color: '#8995A5',
    textAlign: 'center',
    fontSize: 11,
    marginVertical: 25
  }
});
