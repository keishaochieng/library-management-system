import { useEffect, useState } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookGrid({ genreId, search, sort }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ limit: '100' });
    if (genreId) params.set('genreId', genreId);
    if (search) params.set('search', search);
    setLoading(true);
    setError('');

    fetch(`${API_URL}/books?${params}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((json) => {
        setBooks(Array.isArray(json) ? json : json.data);
        setLoading(false);
      })
      .catch((err) => {
        if (err && err.name === 'AbortError') return;
        setError('Could not load books. Is the server running?');
        setLoading(false);
      });

    return () => controller.abort();
  }, [genreId, search]);

  if (loading) {
    // Skeleton cards (stretch)
    return (
      <div className="grid">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="card skeleton">
            <div className="sk-line wide" />
            <div className="sk-line" />
          </div>
        ))}
      </div>
    );
  }
  if (error) return <p className="state error">{error}</p>;
  if (books.length === 0) return <p className="state">No books match your search.</p>;

  // Sort control (stretch)
  const shown = sort ? [...books].sort((a, b) => a[sort].localeCompare(b[sort])) : books;

  return (
    <div className="grid">
      {shown.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
