import { createClient } from "@supabase/supabase-js";
import { isSteamMode } from "./platform";

// O cliente inicia a renovação de sessão no construtor. Até no Vite com
// ?steam=1 é preciso decidir o modo antes de chamar createClient.
const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;

const buildStub = () => {
  const query: any = {
    select: () => query,
    insert: () => query,
    update: () => query,
    delete: () => query,
    eq: () => query,
    single: async () => ({ data: null, error: { code: "STUB" } }),
    then: (resolve: any) => resolve({ data: null, error: null }),
  };
  return {
    from: (_table: string) => query,
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: (notify: (event: "INITIAL_SESSION", session: null) => void) => {
        notify("INITIAL_SESSION", null);
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
      signInWithPassword: async () => ({ data: null, error: { message: "Modo offline" } }),
      signInWithOAuth: async () => ({ data: null, error: { message: "Modo offline" } }),
      signUp: async () => ({ data: { session: null }, error: { message: "Modo offline" } }),
      signOut: async () => ({ error: null }),
      updateUser: async () => ({ data: null, error: { message: "Modo offline" } }),
      resetPasswordForEmail: async () => ({ data: null, error: { message: "Modo offline" } }),
    },
  } as any;
};

const online = !isSteamMode() && url && anon;
export const supabase = online ? createClient(url, anon) : buildStub();

if (!online) {
  console.info("[supabase] rodando em modo offline.");
}
