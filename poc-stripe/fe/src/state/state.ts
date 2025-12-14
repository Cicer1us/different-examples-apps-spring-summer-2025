import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

type UserState = {
  userEmail: string | null;
  setUserEmail: (email: string | null) => void;
  removeUserEmail: () => void;
};

export const useUserStore = create<UserState>()(
  devtools(
    persist(
      (set) => ({
        userEmail: null,
        setUserEmail: (email) => set({ userEmail: email }),
        removeUserEmail: () => set({ userEmail: null }),
      }),
      {
        name: "user-storage",
      }
    ),
    { name: "user-store" }
  )
);
