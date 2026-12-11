import { useState, type FormEvent } from 'react';
import { Search, Plus, Trash2, Edit3, X } from 'lucide-react';
import { api } from '../api/client';
import { BookCover } from './BookCover';
import type { Book, ReadingStatus } from '../types/bookverse';

interface BooksViewProps {
  books: Book[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

export function BooksView({ books, onRefresh, onToast }: BooksViewProps) {
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('All Genres');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [detailBook, setDetailBook] = useState<Book | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Book | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('Literary Fiction');
  const [isbn, setIsbn] = useState('');
  const [publicationYear, setPublicationYear] = useState('2025');
  const [totalPages, setTotalPages] = useState('320');
  const [coverImage, setCoverImage] = useState('');
  const [readingStatus, setReadingStatus] = useState<ReadingStatus>('Not Started');
  const [description, setDescription] = useState('');

  const genres = ['All Genres', ...Array.from(new Set(books.map((b) => b.genre)))];

  const filtered = books.filter((b) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.isbn.toLowerCase().includes(q);
    const matchesGenre = genreFilter === 'All Genres' || b.genre === genreFilter;
    const matchesStatus = statusFilter === 'All Statuses' || b.readingStatus === statusFilter;
    return matchesSearch && matchesGenre && matchesStatus;
  });

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setAuthor('');
    setGenre('Literary Fiction');
    setIsbn('');
    setPublicationYear('2025');
    setTotalPages('320');
    setCoverImage('');
    setReadingStatus('Not Started');
    setDescription('');
  }

  function loadForEdit(b: Book) {
    setEditingId(b.bookId);
    setTitle(b.title);
    setAuthor(b.author);
    setGenre(b.genre);
    setIsbn(b.isbn);
    setPublicationYear(String(b.publicationYear));
    setTotalPages(String(b.totalPages));
    setCoverImage(b.coverImage);
    setReadingStatus(b.readingStatus);
    setDescription(b.description);
    setDetailBook(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        title,
        author,
        genre,
        isbn,
        publicationYear: Number(publicationYear),
        totalPages: Number(totalPages),
        coverImage,
        readingStatus,
        description,
      };
      if (editingId) {
        await api.updateBook(editingId, payload);
        onToast(`Updated "${title}".`);
      } else {
        await api.createBook(payload);
        onToast(`Added "${title}" to the BookVerse catalogue.`);
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save book', true);
    }
  }

  async function handleDeleteConfirmed() {
    if (!confirmDelete) return;
    try {
      await api.deleteBook(confirmDelete.bookId);
      onToast(`Deleted "${confirmDelete.title}".`);
      setConfirmDelete(null);
      if (detailBook?.bookId === confirmDelete.bookId) setDetailBook(null);
      resetForm();
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Delete failed', true);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#F5F0E8]">Book Catalogue</h1>
          <p className="mt-1 text-sm text-[#A6AFB9]">
            Curated club editions, genre filters, and collective reading status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-[#A6AFB9] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Title, author, or ISBN..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-[#151C26] border border-white/[0.1] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>

          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg bg-[#151C26] border border-white/[0.1] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          >
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg bg-[#151C26] border border-white/[0.1] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          >
            <option value="All Statuses">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="Currently Reading">Currently Reading</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Book Gallery */}
        <div className="xl:col-span-8">
          {filtered.length === 0 ? (
            <div className="p-12 rounded-xl bg-[#1B2532] border border-white/[0.08] text-center">
              <p className="font-serif text-lg text-[#F5F0E8]">No books match those filters</p>
              <p className="mt-1 text-sm text-[#A6AFB9]">
                Clear your search query or add a new selection to the club catalogue.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((book) => (
                <div
                  key={book.bookId}
                  onClick={() => setDetailBook(book)}
                  className="group cursor-pointer p-4 rounded-xl bg-[#1B2532] border border-white/[0.08] hover:border-[#E7A65B] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <BookCover
                      src={book.coverImage}
                      title={book.title}
                      author={book.author}
                      className="w-full h-56 rounded-lg mb-4"
                    />
                    <p className="text-xs font-medium text-[#91B7A4]">{book.readingStatus}</p>
                    <h3 className="mt-1 font-serif text-lg font-semibold text-[#F5F0E8] group-hover:text-[#E7A65B] transition-colors line-clamp-1">
                      {book.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#A6AFB9] truncate">
                      {book.author} · {book.genre}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#A6AFB9]">
                    <span className="font-mono tabular-nums">{book.publicationYear}</span>
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => loadForEdit(book)}
                        aria-label={`Edit ${book.title}`}
                        className="p-1.5 rounded hover:text-[#E7A65B] hover:bg-white/[0.05]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(book)}
                        aria-label={`Delete ${book.title}`}
                        className="p-1.5 rounded hover:text-red-400 hover:bg-white/[0.05]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add / Edit Book Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-4 p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">
              {editingId ? `Edit Book #${editingId}` : 'Add Book Selection'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-[#A6AFB9] hover:text-[#F5F0E8]"
              >
                Reset
              </button>
            )}
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Book Title"
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          />
          <input
            type="text"
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Author"
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder="Genre"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
            <input
              type="text"
              required
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
              placeholder="978-0-14-312774-1"
              className="w-full px-3 py-2 text-sm font-mono rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              required
              min={1400}
              max={2027}
              value={publicationYear}
              onChange={(e) => setPublicationYear(e.target.value)}
              placeholder="Year"
              className="w-full px-3 py-2 text-sm font-mono rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
            <input
              type="number"
              required
              min={10}
              value={totalPages}
              onChange={(e) => setTotalPages(e.target.value)}
              placeholder="Pages"
              className="w-full px-3 py-2 text-sm font-mono rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>
          <select
            value={readingStatus}
            onChange={(e) => setReadingStatus(e.target.value as ReadingStatus)}
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          >
            <option value="Not Started">Not Started</option>
            <option value="Currently Reading">Currently Reading</option>
            <option value="Completed">Completed</option>
          </select>
          <input
            type="text"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            placeholder="Cover image path (optional)"
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          />
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Editorial synopsis..."
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          />
          <button
            type="submit"
            className="w-full px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#E7A65B] text-[#0D1117] hover:bg-[#eeb46e] transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Save Book Changes' : 'Add to Catalogue'}</span>
          </button>
        </form>
      </div>

      {/* Book Detail Modal */}
      {detailBook && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl p-6 sm:p-8 rounded-xl bg-[#1B2532] border border-white/[0.12] relative">
            <button
              type="button"
              onClick={() => setDetailBook(null)}
              aria-label="Close book details"
              className="absolute right-4 top-4 p-2 text-[#A6AFB9] hover:text-[#F5F0E8]"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex flex-col sm:flex-row gap-6">
              <BookCover
                src={detailBook.coverImage}
                title={detailBook.title}
                author={detailBook.author}
                className="w-44 h-64 shrink-0 rounded-lg border border-white/[0.1]"
              />
              <div className="flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#91B7A4]">
                    {detailBook.readingStatus} · {detailBook.genre}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#F5F0E8]">
                    {detailBook.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#A6AFB9]">by {detailBook.author}</p>
                  <p className="mt-2 text-xs font-mono tabular-nums text-[#A6AFB9]">
                    ISBN {detailBook.isbn} · {detailBook.publicationYear} · {detailBook.totalPages} pages
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#F5F0E8]/90">
                    {detailBook.description}
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => loadForEdit(detailBook)}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#E7A65B] text-[#0D1117]"
                  >
                    Edit Book
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(detailBook)}
                    className="px-4 py-2 text-xs font-medium rounded-lg bg-[#151C26] border border-white/[0.1] text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 rounded-xl bg-[#1B2532] border border-white/[0.12] space-y-4">
            <h3 className="font-serif text-xl font-semibold text-[#F5F0E8]">Delete Book Selection</h3>
            <p className="text-sm text-[#A6AFB9]">
              Delete <span className="text-[#F5F0E8] font-medium">{confirmDelete.title}</span>? Associated meetings and
              discussions will also be removed.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#151C26] border border-white/[0.1] text-[#F5F0E8]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirmed}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white"
              >
                Delete Book
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
