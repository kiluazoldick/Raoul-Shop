"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Download, Trash2, Plus } from "lucide-react";
import { jsPDF } from "jspdf";

interface Article {
  id: string;
  name: string;
  price: number;
}

interface FactureItem {
  articleId: string;
  name: string;
  quantity: number;
  price: number;
}

export default function FacturePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [factureItems, setFactureItems] = useState<FactureItem[]>([]);
  const [clientName, setClientName] = useState("");
  const [selectedArticleId, setSelectedArticleId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [mounted, setMounted] = useState(false);

  // Charger articles depuis localStorage
  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("articles");
    if (saved) {
      setArticles(JSON.parse(saved));
    }
  }, []);

  const handleAddItem = () => {
    if (!selectedArticleId || !quantity.trim()) return;

    const article = articles.find((a) => a.id === selectedArticleId);
    if (!article) return;

    const existingItem = factureItems.find(
      (item) => item.articleId === selectedArticleId,
    );

    if (existingItem) {
      setFactureItems(
        factureItems.map((item) =>
          item.articleId === selectedArticleId
            ? { ...item, quantity: item.quantity + parseInt(quantity) }
            : item,
        ),
      );
    } else {
      setFactureItems([
        ...factureItems,
        {
          articleId: selectedArticleId,
          name: article.name,
          quantity: parseInt(quantity),
          price: article.price,
        },
      ]);
    }

    setSelectedArticleId("");
    setQuantity("1");
  };

  const handleRemoveItem = (articleId: string) => {
    setFactureItems(
      factureItems.filter((item) => item.articleId !== articleId),
    );
  };

  const calculateTotal = () => {
    return factureItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
  };

  const generatePDF = () => {
    if (!clientName.trim() || factureItems.length === 0) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;
    const contentWidth = pageWidth - 2 * margin;

    let yPos = margin;

    // En-tête
    doc.setFontSize(28);
    doc.setTextColor(30, 41, 59); // slate-900
    doc.text("FACTURE", margin, yPos);
    yPos += 15;

    // Logo/Info entreprise
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text("Raoul Shop", margin, yPos);
    yPos += 5;
    doc.text("Gestion de facturation", margin, yPos);
    yPos += 10;

    // Info client
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`Client: ${clientName}`, margin, yPos);
    yPos += 5;
    doc.text(`Date: ${new Date().toLocaleDateString("fr-FR")}`, margin, yPos);
    yPos += 10;

    // Ligne de séparation
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 10;

    // En-têtes tableau
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.setFont(undefined, "bold");

    const col1 = margin;
    const col2 = margin + 80;
    const col3 = margin + 110;
    const col4 = pageWidth - margin - 25;

    doc.text("Article", col1, yPos);
    doc.text("Quantité", col2, yPos);
    doc.text("Prix unit.", col3, yPos);
    doc.text("Total", col4, yPos);

    yPos += 8;

    // Contenu tableau
    doc.setFont(undefined, "normal");
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);

    factureItems.forEach((item) => {
      const itemTotal = item.price * item.quantity;
      doc.text(item.name, col1, yPos);
      doc.text(item.quantity.toString(), col2, yPos);
      doc.text(`${item.price.toFixed(2)}€`, col3, yPos);
      doc.text(`${itemTotal.toFixed(2)}€`, col4, yPos);
      yPos += 7;
    });

    // Ligne de séparation
    yPos += 5;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 8;

    // Total
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.setFont(undefined, "bold");
    const total = calculateTotal();
    doc.text(`Total: ${total.toFixed(2)}€`, col4 - 30, yPos);

    // Télécharger
    doc.save(`facture_${clientName}_${new Date().getTime()}.pdf`);
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header avec retour */}
        <div className="mb-8 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" className="text-slate-600">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Créer une facture
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulaire */}
          <Card className="lg:col-span-1 p-6 h-fit sticky top-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Infos facture
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nom du client
                </label>
                <Input
                  placeholder="Ex: Rissouck Christian"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Sélectionner un article
                </label>
                <select
                  value={selectedArticleId}
                  onChange={(e) => setSelectedArticleId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="">Choisir un article...</option>
                  {articles.map((article) => (
                    <option key={article.id} value={article.id}>
                      {article.name} - {article.price.toFixed(2)} XAF
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Quantité
                </label>
                <Input
                  type="number"
                  placeholder="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  min="1"
                  onKeyPress={(e) => e.key === "Enter" && handleAddItem()}
                />
              </div>

              <Button
                onClick={handleAddItem}
                className="w-full bg-slate-900 hover:bg-slate-800"
              >
                <Plus className="w-4 h-4 mr-2" />
                Ajouter à la facture
              </Button>
            </div>
          </Card>

          {/* Contenu facture */}
          <div className="lg:col-span-2 space-y-6">
            {/* Aperçu facture */}
            <Card className="p-8 bg-white">
              <div className="mb-6 pb-6 border-b border-slate-200">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">
                  FACTURE
                </h2>
                <div className="text-sm text-slate-600 space-y-1">
                  <p>
                    <span className="font-medium text-slate-900">
                      Raoul Shop
                    </span>{" "}
                    - Gestion de facturation
                  </p>
                  <p>Date: {new Date().toLocaleDateString("fr-FR")}</p>
                  {clientName && (
                    <p>
                      <span className="font-medium text-slate-900">
                        Client:
                      </span>{" "}
                      {clientName}
                    </p>
                  )}
                </div>
              </div>

              {/* Articles facture */}
              {factureItems.length === 0 ? (
                <p className="text-slate-500 text-center py-8">
                  Aucun article dans la facture
                </p>
              ) : (
                <>
                  <div className="mb-6">
                    <div className="grid grid-cols-12 gap-2 mb-4 pb-4 border-b border-slate-200">
                      <div className="col-span-6 font-medium text-slate-900">
                        Article
                      </div>
                      <div className="col-span-2 text-right font-medium text-slate-900">
                        Quantité
                      </div>
                      <div className="col-span-2 text-right font-medium text-slate-900">
                        Prix unit.
                      </div>
                      <div className="col-span-2 text-right font-medium text-slate-900">
                        Total
                      </div>
                    </div>

                    {factureItems.map((item) => {
                      const itemTotal = item.price * item.quantity;
                      return (
                        <div
                          key={item.articleId}
                          className="grid grid-cols-12 gap-2 items-center py-3 border-b border-slate-100"
                        >
                          <div className="col-span-6 text-slate-900">
                            {item.name}
                          </div>
                          <div className="col-span-2 text-right text-slate-600">
                            {item.quantity}
                          </div>
                          <div className="col-span-2 text-right text-slate-600">
                            {item.price.toFixed(2)}
                          </div>
                          <div className="col-span-1 text-right font-medium text-slate-900">
                            {itemTotal.toFixed(2)}
                          </div>
                          <div className="col-span-1 text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveItem(item.articleId)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Total */}
                  <div className="pt-4 border-t-2 border-slate-900">
                    <div className="flex justify-end">
                      <div className="text-right">
                        <p className="text-slate-600 text-sm mb-2">Total TTC</p>
                        <p className="text-3xl font-bold text-slate-900">
                          {calculateTotal().toFixed(2)} XAF
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </Card>

            {/* Bouton télécharger */}
            {factureItems.length > 0 && clientName.trim() && (
              <Button
                onClick={generatePDF}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white py-6 text-lg"
              >
                <Download className="w-5 h-5 mr-2" />
                Télécharger la facture PDF
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
