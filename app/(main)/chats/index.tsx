// app/(main)/chats/index.tsx
import { DataContext } from "@/context/DataContext";
import { useRouter } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { FlatList, Image, Text, TouchableOpacity, View } from "react-native";

// 🔹 Lista de usuarios fake (ejemplo)
const fakeUsers = [
  {
    id: "1",
    name: "Daniel",
    avatar_url: "https://placekitten.com/200/200",
    username: "daniel123",
  },
  {
    id: "2",
    name: "María",
    avatar_url: "https://placekitten.com/201/201",
    username: "maria456",
  },
];

export default function ChatListScreen() {
  const router = useRouter();
  const { getUsers } = useContext(DataContext);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    // Cargar usuarios desde el contexto
    const fetchUsers = async () => {
      console.log("Cargando usuarios...");
      const loadedUsers = await getUsers();
      console.log("Usuarios cargados:", loadedUsers);
      setUsers(loadedUsers);
    };
    fetchUsers();
  }, []);

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 16 }}>
        Chats
      </Text>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 16,
              padding: 10,
              backgroundColor: "#f9f9f9",
              borderRadius: 8,
            }}
            onPress={() =>
              router.push({
                pathname: "/(main)/chats/chat", // ✅ ahora apunta al archivo dinámico
                params: {
                  chatId: item.id,
                  otherName: item.username,
                  otherAvatar: item.avatar_url,
                },
              })
            }
          >
            <Image
              style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                marginRight: 12,
              }}
              source={{ uri: item.avatar_url }}
            />
            <Text style={{ fontSize: 16 }}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
