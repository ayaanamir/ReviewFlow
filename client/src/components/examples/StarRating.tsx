import { StarRating } from "../StarRating";
import { useState } from "react";

export default function StarRatingExample() {
  const [rating, setRating] = useState(3);

  return (
    <div className="p-6 space-y-6">
      <div>
        <p className="text-sm font-medium mb-2">Static Rating</p>
        <StarRating rating={4} />
      </div>
      <div>
        <p className="text-sm font-medium mb-2">Interactive Rating (Click stars)</p>
        <StarRating rating={rating} interactive onRatingChange={setRating} />
        <p className="text-sm text-muted-foreground mt-2">Current rating: {rating}</p>
      </div>
      <div>
        <p className="text-sm font-medium mb-2">Large Size</p>
        <StarRating rating={5} size="lg" />
      </div>
    </div>
  );
}
