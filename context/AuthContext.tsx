import { supabase } from "@/utils/supabase";
import { createContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { User } from "../types/common.type";


interface AuthContextProps {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean> | void;
  register: (name: string, email: string, password: string) => Promise<boolean> | void;
  resetpassword: (email: string) => void;
}




export const AuthContext = createContext({} as AuthContextProps);

export const AuthProvider = ({ children }: any) => {
  const [user, setUser] = useState<any>(null);

  // ✅ Revisar sesión al iniciar app
  useEffect(() => {
    const session = supabase.auth.getSession();
    session.then(({ data }) => {
      if (data.session) {
        setUser(data.session.user);
      }
    });

    // Listener de cambios
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // ✅ LOGIN
  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.log("Error en login:", error.message);
      return false;
    }
    setUser(data.user);
    return true;
  };

  // ✅ REGISTER
const register = async (name: string, email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name } },
  });

  if (error) {
    Alert.alert("Error en registro", error.message);
    console.log("Error en register:", error);
    return false;
  }

  if (data.user) {
    // 👇 Insertar en la tabla usuarios
    const { error: insertError } = await supabase
      .from("usuarios")
      .insert([
        {
          id: data.user.id,   // el id de auth.users
          name,               // nombre del input
          email,              // email del input
        },
      ]);

    if (insertError) {
      console.log("Error insertando en usuarios:", insertError);
      return false;
    }

    Alert.alert(
      "Revisa tu correo",
      "Confirma tu cuenta antes de iniciar sesión."
    );
    console.log("Usuario creado:", data.user);

    setUser(data.user);
    return true;
  }

  return false;
};



  const resetpassword = (email: string) => {
    
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        resetpassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
