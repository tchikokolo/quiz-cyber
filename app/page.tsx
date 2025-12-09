"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";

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
  const [question, setQuestion] = useState<Question | null>(null);

  useEffect(() => {
    fetchQuestion();
  }, []);

  async function fetchQuestion() {
    const { data, error } = await supabase
      .from("question")
      .select(`
        id,
        texte,
        reponses:reponse (
          id,
          texte,
          est_correcte
        )
      `)
      .order("id", { ascending: true })
      .limit(1)
      .single();

    if (error) {
      console.error("Erreur Supabase:", error);
    } else {
      setQuestion(data);
    }
  }

  function handleClick(reponse: Reponse) {
    if (reponse.est_correcte) {
      alert("Bonne réponse !");
    } else {
      alert("Mauvaise réponse.");
    }
  }

  if (!question) return <div>Chargement de la question...</div>;

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-md shadow-md">
      <h1 className="text-xl font-bold mb-4">{question.texte}</h1>
      {question.reponses.map((reponse) => (
        <Button
          key={reponse.id}
          onClick={() => handleClick(reponse)}
          className="w-full justify-start mt-4"
          variant="outline"
        >
          {reponse.texte}
        </Button>
      ))}
    </div>
  );
}
