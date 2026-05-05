import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  FlatList,
  // Melhoria 2: evita que o teclado sobreponha os campos em telas pequenas
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  createProduct,
  getProducts,
  deleteProduct,
  updateProduct,
} from "../firebase/productService";
// Melhoria 1: utilitário de formatação de preço no padrão brasileiro (R$ 1.234,56)
import { formatBRL, formatBRLFromValue } from "../utils/formatBRL";

export default function HomeScreen({ navigation, route }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [barcode, setBarcode] = useState("");
  const [products, setProducts] = useState([]);
  const [editingProductId, setEditingProductId] = useState(null);

  async function loadProducts() {
    try {
      const productList = await getProducts();
      setProducts(productList);
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível carregar os produtos.");
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  // Melhoria 3: ao retornar do scanner, restaura todos os campos do formulário
  // (name, price e editingProductId são enviados como params ao abrir o scanner
  //  e devolvidos junto com o código lido, evitando perda de dados)
  useEffect(() => {
    const params = route.params;
    if (!params?.scannedBarcode) return;

    setBarcode(String(params.scannedBarcode));
    if (params.preservedName !== undefined) setName(params.preservedName);
    if (params.preservedPrice !== undefined) setPrice(params.preservedPrice);
    if (params.preservedEditingId !== undefined)
      setEditingProductId(params.preservedEditingId);
  }, [route.params?.scannedBarcode]);

  function clearForm() {
    setName("");
    setPrice("");
    setBarcode("");
    setEditingProductId(null);
  }

  // Melhoria 1: aplica a máscara BRL a cada tecla digitada no campo preço
  function handlePriceChange(text) {
    setPrice(formatBRL(text));
  }

  async function handleSaveProduct() {
    if (!name.trim() || !price.trim()) {
      Alert.alert("Atenção", "Preencha nome e preço do produto.");
      return;
    }

    const productData = {
      name: name.trim(),
      price: price.trim(),
      barcode: barcode ? String(barcode).trim() : "",
    };

    try {
      if (editingProductId) {
        await updateProduct(editingProductId, productData);
        Alert.alert("Sucesso", "Produto atualizado com sucesso!");
      } else {
        await createProduct(productData);
        Alert.alert("Sucesso", "Produto cadastrado com sucesso!");
      }

      clearForm();
      await loadProducts();
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível salvar o produto.");
    }
  }

  function handleEditProduct(product) {
    setName(product.name || "");
    // Melhoria 1: normaliza o preço salvo (ex: "10.50") para o formato BRL ao editar
    setPrice(formatBRLFromValue(product.price || ""));
    setBarcode(product.barcode || "");
    setEditingProductId(product.id);
  }

  function handleCancelEdit() {
    clearForm();
  }

  async function handleDeleteProduct(productId) {
    // Substituído window.confirm() (API web) por Alert nativo do React Native
    Alert.alert(
      "Confirmar exclusão",
      "Tem certeza que deseja excluir este produto?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteProduct(productId);
              if (editingProductId === productId) clearForm();
              Alert.alert("Sucesso", "Produto excluído com sucesso!");
              await loadProducts();
            } catch (error) {
              console.error(error);
              Alert.alert("Erro", "Não foi possível excluir o produto.");
            }
          },
        },
      ]
    );
  }

  // Melhoria 3: passa os dados atuais do formulário para o scanner poder devolvê-los
  function handleOpenScanner() {
    navigation.navigate("BarcodeScanner", {
      currentName: name,
      currentPrice: price,
      currentEditingId: editingProductId,
    });
  }

  // Melhoria 4: formulário no header da FlatList para que todo o conteúdo
  // (formulário + lista) role em conjunto, sem FlatList aninhada em ScrollView
  const formHeader = (
    <View>
      <Text style={{ fontSize: 24, marginTop: 40, marginBottom: 20 }}>
        Bem-vindo!
      </Text>

      <View style={{ marginBottom: 20 }}>
        <Button title="Ler código de barras" onPress={handleOpenScanner} />
      </View>

      <TextInput
        placeholder="Nome do produto"
        value={name}
        onChangeText={setName}
        style={{
          borderWidth: 1,
          marginBottom: 10,
          padding: 10,
          borderRadius: 5,
        }}
      />

      {/* Melhoria 1: máscara aplicada via handlePriceChange → formatBRL() */}
      <TextInput
        placeholder="Preço (ex: R$ 1.234,56)"
        value={price}
        onChangeText={handlePriceChange}
        keyboardType="numeric"
        style={{
          borderWidth: 1,
          marginBottom: 10,
          padding: 10,
          borderRadius: 5,
        }}
      />

      <TextInput
        placeholder="Código de barras"
        value={barcode}
        onChangeText={setBarcode}
        style={{
          borderWidth: 1,
          marginBottom: 20,
          padding: 10,
          borderRadius: 5,
        }}
      />

      <Button
        title={editingProductId ? "Atualizar produto" : "Cadastrar produto"}
        onPress={handleSaveProduct}
      />

      {editingProductId && (
        <View style={{ marginTop: 10 }}>
          <Button title="Cancelar edição" onPress={handleCancelEdit} />
        </View>
      )}

      <Text style={{ fontSize: 20, marginTop: 30, marginBottom: 10 }}>
        Produtos cadastrados
      </Text>
    </View>
  );

  // Melhoria 4: botão Sair no footer da FlatList, sempre visível após a lista
  const formFooter = (
    <View style={{ marginTop: 20, marginBottom: 20 }}>
      <Button title="Sair" onPress={() => navigation.navigate("Login")} />
    </View>
  );

  return (
    // Melhoria 2: empurra o conteúdo para cima quando o teclado abre,
    // evitando que os campos fiquem escondidos em telas pequenas
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Melhoria 4: FlatList controla todo o scroll da tela */}
      <FlatList
        contentContainerStyle={{ padding: 20 }}
        data={products}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={formHeader}
        ListFooterComponent={formFooter}
        ListEmptyComponent={<Text>Nenhum produto cadastrado.</Text>}
        renderItem={({ item }) => (
          <View
            style={{
              borderWidth: 1,
              borderRadius: 5,
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Text>Nome: {item.name}</Text>
            <Text>Preço: {item.price}</Text>
            <Text>Código de barras: {item.barcode || "Não informado"}</Text>

            <View style={{ marginTop: 10 }}>
              <Button title="Editar" onPress={() => handleEditProduct(item)} />
            </View>

            <View style={{ marginTop: 10 }}>
              <Button
                title="Excluir"
                onPress={() => handleDeleteProduct(item.id)}
              />
            </View>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}