"use client";

import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

// 
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {

  const [question, setQuestion] = useState<any>(null);

  useEffect(() => {
    async function fetchQuestion() {
      const { data, error } = await supabase
        .from('question')
        .select('*');

      if (error) {
        console.error(error);
      } else {
        console.log(data);
        setQuestion(data[0]);
      }
    }

    fetchQuestion();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">Bienvenue sur CyberQuiz</h1>

      {question ? (
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Question</CardTitle>
          </CardHeader>
          <CardContent>
            <h2>{question.texte}</h2>
          </CardContent>
        </Card>
      ) : (
        <p>Chargement de la question...</p>
      )}
    </div>
  );
}
