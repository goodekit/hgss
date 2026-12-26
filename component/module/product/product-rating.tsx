const ProductRating = ({ value, caption }: { value: number; caption?: string }) => (
  <div className="flex gap-2">
    <div className="flex gap-1 text-black dark:text-tape">
      {[1, 2, 3, 4, 5].map(level => (
        <svg
          key={level}
          xmlns="http://www.w3.org/2000/svg"
          width="12" height="12" viewBox="0 0 24 24"
          fill={value >= level - 0.5 ? 'currentColor' : 'none'}
          stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
          className="lucide lucide-rectangle-horizontal"
        >
          <rect width="20" height="12" x="2" y="6" rx="2" />
        </svg>
      ))}
    </div>
    {caption && <span className="text-sm">{caption}</span>}
  </div>
)

export default ProductRating
