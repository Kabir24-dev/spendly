// What Strapi 5 sends for one expense (documents are flat, with a documentId)
export type StrapiExpense = {
  id: number;
  documentId: string;
  title: string;
  amount: number | string; // decimals can arrive as text, so we convert
  category: string;
  date: string;
  note?: string | null;
};

export type StrapiList<T> = {
  data: T[];
  meta: { pagination: { page: number; pageSize: number; pageCount: number; total: number } };
};

export type StrapiOne<T> = { data: T };

export type AuthUser = {
  id: number;
  documentId?: string;
  username: string;
  email: string;
};

// Login and register both answer with a token and the user
export type AuthResponse = { jwt: string; user: AuthUser };