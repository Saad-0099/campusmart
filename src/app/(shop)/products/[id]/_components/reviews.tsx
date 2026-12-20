import { ActionForm } from "@/components/action-form";
import { formatDate } from "@/lib/format";
import { canReview, getReviews } from "@/lib/live-data";
import { getUser } from "@/lib/session";
import { postReview, removeListing, removeReview } from "../actions";

// Reads the session cookie, so it runs on every request (SSR) and is streamed into the static page
export async function Reviews({ productId }: { productId: number }) {
  const user = await getUser();
  const reviews = await getReviews(productId);
  const showForm = user?.role === "buyer" && (await canReview(productId, user.id));

  return (
    <>
      {reviews.length === 0 && <p>No reviews yet.</p>}
      <ul className="space-y-3">
        {reviews.map((review) => (
          <li key={review.id} className="card">
            <p className="font-semibold">{review.rating} out of 5</p>
            <p>{review.body}</p>
            <p className="text-sm text-muted">{review.userName}, {formatDate(review.createdAt)}</p>
            {user?.role === "admin" && (
              <form action={removeReview.bind(null, review.id)}>
                <button className="cursor-pointer text-danger underline">Remove review</button>
              </form>
            )}
          </li>
        ))}
      </ul>

      {showForm && (
        <div className="card mt-6 max-w-lg">
          <ActionForm action={postReview.bind(null, productId)}>
            <h3 className="font-semibold">Write a review</h3>
            <label className="block">
              Rating (1 to 5)
              <input name="rating" type="number" min="1" max="5" required className="input" />
            </label>
            <label className="block">
              Review
              <textarea name="body" required minLength={3} maxLength={500} rows={3} className="input" />
            </label>
            <button className="btn">Post review</button>
          </ActionForm>
        </div>
      )}

      {user?.role === "admin" && (
        <form action={removeListing.bind(null, productId)} className="mt-6">
          <button className="cursor-pointer text-danger underline">Remove this listing</button>
        </form>
      )}
    </>
  );
}
