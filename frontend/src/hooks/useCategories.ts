
import { useEffect, useState } from "react";
import api from "@/lib/api";

type Category = {
  id: number;
  label: string;
};

export default function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api.get("/project-categories/")
      .then(res => setCategories(res.data))
      .catch(console.error);
  }, []);

  return categories;
}