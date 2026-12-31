export default function ReviewStars({ rating }: { rating: number }) {
  return (
    <p className="text-lg" role="img" aria-label={`${rating} out of 5 stars`}>
      {'⭐'.repeat(rating)}
    </p>
  );
}
