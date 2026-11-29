import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const { readingList, addBook, removeBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setBook(null);
    setError('');

    fetch(`${API_URL}/books/${id}`, { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) throw new Error('Book not found.');
        if (!res.ok) throw new Error('Could not load this book.');
        return res.json();
      })
      .then(setBook)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      });

    return () => controller.abort();
  }, [id]);

  const saved = book && readingList.some((b) => b.id === book.id);

  return (
    <section>
      <Link to="/" className="back">&larr; Back to catalog</Link>
      {!book && !error && <p className="state">Loading...</p>}
      {error && <p className="state error">{error}</p>}
      {book && (
        <article className="detail">
          <h1>{book.title}</h1>
          <p className="author">by {book.author}</p>
          <dl>
            <dt>Genre</dt>
            <dd>{book.genre ? book.genre.name : 'Unknown'}</dd>
            <dt>ISBN</dt>
            <dd>{book.isbn}</dd>
            {book.publishedYear && (<><dt>Published</dt><dd>{book.publishedYear}</dd></>)}
            <dt>Copies</dt>
            <dd>{book.copiesAvailable} available of {book.totalCopies}</dd>
          </dl>
          <button
            type="button"
            className={saved ? 'btn secondary' : 'btn'}
            onClick={() => (saved ? removeBook(book.id) : addBook(book))}
          >
            {saved ? 'Remove from reading list' : 'Add to reading list'}
          </button>
        </article>
      )}
    </section>
  );
}
