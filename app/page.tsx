"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

// Configure ton client Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

interface Reponse {
  id: number;
  texte: string;
  est_correcte: boolean;
}

interface Question {
  id: number;
  texte: string;
  reponses: Reponse[];
}

export default function Home() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedReponse, setSelectedReponse] = useState<number | null>(null);

  useEffect(() => {
    fetchQuestions();
  }, []);

  // Récupérer toutes les questions + réponses
  async function fetchQuestions() {
    const { data: questionsData, error: qError } = await supabase
      .from("question")
      .select("*")
      .order("id", { ascending: true });

    if (qError || !questionsData) {
      console.error("Erreur récupération questions:", qError);
      return;
    }

    const questionsWithReponses: Question[] = [];

    for (const q of questionsData) {
      const { data: reponsesData, error: rError } = await supabase
        .from("reponse")
        .select("*")
        .eq("id_question", q.id);

      if (rError || !reponsesData) {
        console.error("Erreur récupération réponses:", rError);
        continue;
      }

      questionsWithReponses.push({
        ...q,
        reponses: reponsesData,
      });
    }

    setQuestions(questionsWithReponses);
  }

  function handleClick(reponse: Reponse) {
    if (selectedReponse !== null) return; // empêche les clics multiples

    setSelectedReponse(reponse.id);

    const correcte = Boolean(reponse.est_correcte);
    if (correcte) setScore(score + 1);

    // Passe à la question suivante après 1 seconde
    setTimeout(() => {
      setSelectedReponse(null);
      setCurrentIndex(currentIndex + 1); // <-- incrémente toujours pour déclencher l'écran final
    }, 1000);
  }

  if (questions.length === 0) return <div>Chargement des questions...</div>;

  // Affichage du score final
  if (currentIndex >= questions.length) {
    return (
      <div className="max-w-md mx-auto mt-10 p-6 border rounded-md shadow-md text-center">
        <h1 className="text-2xl font-bold mb-4">Quiz terminé ! 🎉</h1>
        <p className="text-lg">Votre score : {score} / {questions.length}</p>
      </div>
    );
  }

  const question = questions[currentIndex];

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-md shadow-md">
      <Alert className="bg-blue-50 border-blue-300 text-blue-800 mb-6">
        <AlertTitle className="text-xl font-semibold">{question.texte}</AlertTitle>
        <AlertDescription>Choisissez la bonne réponse ci-dessous :</AlertDescription>
      </Alert>

      {question.reponses.map((reponse) => {
        const isSelected = selectedReponse === reponse.id;
        const correcte = Boolean(reponse.est_correcte);

        // Style des boutons avec Tailwind CSS
        let style = "w-full justify-start mt-3 border rounded-md py-2";

        if (selectedReponse !== null) {
          if (correcte) {
            style += " bg-green-500 text-white border-green-700"; // bonne réponse toujours verte
          } else if (isSelected) {
            style += " bg-red-500 text-white border-red-700"; // mauvaise réponse sélectionnée
          } else {
            style += " bg-white text-gray-800 border-gray-300"; // non sélectionnée
          }
        } else {
          style += " bg-white text-gray-800 hover:bg-gray-100"; // état normal avant clic
        }

        return (
          <Button
            key={reponse.id}
            onClick={() => handleClick(reponse)}
            className={style}
          >
            {reponse.texte}
          </Button>
        );
      })}

      {/* Feedback texte */}
      {selectedReponse !== null && (
        <div className="mt-4 text-center font-semibold text-lg">
          {question.reponses.find(r => r.id === selectedReponse)?.est_correcte
            ? "Bonne réponse ! ✅"
            : "Mauvaise réponse ❌"}
        </div>
      )}
    </div>
  );
}
