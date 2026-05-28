"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Trash2, Edit2, Plus } from "lucide-react";

interface Article {
  id: string;
  name: string;
  price: number;
}

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Charger depuis localStorage au montage
  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("articles");
    if (saved) {
      setArticles(JSON.parse(saved));
    }
  }, []);

  // Sauvegarder dans localStorage
  const saveArticles = (newArticles: Article[]) => {
    setArticles(newArticles);
    if (mounted) {
      localStorage.setItem("articles", JSON.stringify(newArticles));
    }
  };

  const handleAddArticle = () => {
    if (!name.trim() || !price.trim()) return;

    if (editingId) {
      // Mode édition
      const updated = articles.map((a) =>
        a.id === editingId ? { id: a.id, name, price: parseFloat(price) } : a,
      );
      saveArticles(updated);
      setEditingId(null);
    } else {
      // Nouveau article
      const newArticle: Article = {
        id: Date.now().toString(),
        name,
        price: parseFloat(price),
      };
      saveArticles([...articles, newArticle]);
    }

    setName("");
    setPrice("");
  };

  const handleEdit = (article: Article) => {
    setName(article.name);
    setPrice(article.price.toString());
    setEditingId(article.id);
  };

  const handleDelete = (id: string) => {
    saveArticles(articles.filter((a) => a.id !== id));
  };

  const handleCancel = () => {
    setEditingId(null);
    setName("");
    setPrice("");
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-2">
            Raoul Shop
          </h1>
          <p className="text-slate-600">
            Gestion simple et efficace de vos factures
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulaire */}
          <Card className="lg:col-span-1 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              {editingId ? "Modifier" : "Ajouter"} un article
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nom de l&apos;article
                </label>
                <Input
                  placeholder="Ex: Air Force 1"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAddArticle()}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Prix (XAF)
                </label>
                <Input
                  type="number"
                  placeholder="25.000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAddArticle()}
                  step="0.01"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  onClick={handleAddArticle}
                  className="flex-1 bg-slate-900 hover:bg-slate-800"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {editingId ? "Mettre à jour" : "Ajouter"}
                </Button>
                {editingId && (
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    className="flex-1"
                  >
                    Annuler
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {/* Liste des articles et facture */}
          <div className="lg:col-span-2 space-y-6">
            {/* Articles */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">
                Articles ({articles.length})
              </h2>

              {articles.length === 0 ? (
                <p className="text-slate-500 text-center py-8">
                  Aucun article pour le moment
                </p>
              ) : (
                <div className="space-y-2">
                  {articles.map((article) => (
                    <div
                      key={article.id}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {article.name}
                        </p>
                        <p className="text-sm text-slate-600">
                          {article.price.toFixed(2)} XAF
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(article)}
                          className="text-slate-600 hover:text-slate-900"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(article.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Bouton Facture */}
            {articles.length > 0 && (
              <Card className="p-6 bg-slate-900 text-white">
                <h2 className="text-lg font-semibold mb-4">
                  Créer une facture
                </h2>
                <p className="text-slate-300 text-sm mb-4">
                  Vous avez {articles.length} article
                  {articles.length > 1 ? "s" : ""} disponible
                  {articles.length > 1 ? "s" : ""}
                </p>
                <Link href="/facture" className="block">
                  <Button className="w-full bg-white text-slate-900 hover:bg-slate-100 font-semibold">
                    Créer une facture
                  </Button>
                </Link>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
