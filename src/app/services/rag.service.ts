import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';

export interface RagResponse {
  ragAnswer: string | null,
  llmAnswer: string | null,
  source: 'RAG' | 'LLM',
  usedContext: boolean,
  movies: string[]
}

@Injectable({
  providedIn: 'root',
})
export class RagService {

  http = inject(HttpClient);

  private readonly _ragResponse = signal<RagResponse | null>(null);
  readonly ragResponse = this._ragResponse.asReadonly();

  constructor() {}

  base = window.location.hostname === 'localhost'
  ? 'http://localhost:3000'
  : 'https://maraudersmapchat.onrender.com';

  async query(q: string) {
    const res = await fetch(this.base + '/api/rag/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q }),
    });
    if (!res.ok) throw new Error('Server error ' + res.status);
    console.log(res.json());
    return res.json();
  }


/* getRagAnswer(question: string): void {
  this._ragResponse.set(null);  // 👈 force reset first
  this.http
    .post<RagResponse>(`${this.base}/api/rag/query`, { question })
    .subscribe({
      next: (res) => {
        this._ragResponse.set({ ...res }); // 👈 spread forces new reference
      },
      error: (err) => {
        console.error('RAG error', err);
        this._ragResponse.set(null);
      }
    });
} */

    getRagAnswer(question: string) {
  return this.http.post<RagResponse>(
    `${this.base}/api/rag/query`,
    { question }
  );
}

}
