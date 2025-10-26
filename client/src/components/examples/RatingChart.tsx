import { RatingChart } from "../RatingChart";

const mockData = [
  { date: "Oct 1", rating: 4.2 },
  { date: "Oct 5", rating: 4.3 },
  { date: "Oct 10", rating: 4.5 },
  { date: "Oct 15", rating: 4.4 },
  { date: "Oct 20", rating: 4.6 },
  { date: "Oct 25", rating: 4.7 },
];

export default function RatingChartExample() {
  return (
    <div className="p-6">
      <RatingChart data={mockData} />
    </div>
  );
}
