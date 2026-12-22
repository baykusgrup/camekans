import Link from 'next/link';
import type { CommentItem } from '@/lib/types';
import { formatDateTR } from '@/lib/format';

function initial(name: string): string {
  return (name.trim()[0] || '?').toLocaleUpperCase('tr-TR');
}

export default function Comments({ comments }: { comments: CommentItem[] }) {
  const real = comments.filter((comment) => comment.type === 'comment');
  const pingbacks = comments.filter((comment) => comment.type !== 'comment');

  return (
    <section id="yorumlar" className="comments-section" aria-labelledby="comments-title">
      <h2 id="comments-title" className="comments-title">
        Yorumlar <span className="comments-count">{real.length}</span>
      </h2>

      {real.length === 0 ? (
        <p className="no-comments">Bu yazıya henüz yorum yapılmamış.</p>
      ) : (
        <div className="comment-list">
          {real.map((comment) => (
            <article key={comment.id} className="comment-item" id={`yorum-${comment.id}`}>
              <div className="comment-avatar" aria-hidden="true">
                {initial(comment.author)}
              </div>
              <div className="comment-body">
                <div className="comment-head">
                  <strong className="comment-author">{comment.author || 'Anonim'}</strong>
                  <time className="comment-date" dateTime={comment.dateIso}>
                    {formatDateTR(comment.date)}
                  </time>
                </div>
                <p className="comment-content">{comment.content}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {pingbacks.length > 0 ? (
        <div className="pingbacks">
          <h3 className="pingbacks-title">
            Bu yazıya bağlantı verenler <span className="comments-count">{pingbacks.length}</span>
          </h3>
          <ul className="pingback-list">
            {pingbacks.map((comment) => (
              <li key={comment.id} id={`baglanti-${comment.id}`}>
                {comment.authorUrl ? (
                  <Link href={comment.authorUrl} className="pingback-author">
                    {comment.author}
                  </Link>
                ) : (
                  <span className="pingback-author">{comment.author}</span>
                )}
                {comment.content ? (
                  <span className="pingback-content"> — {comment.content}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
