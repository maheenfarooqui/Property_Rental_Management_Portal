export default function Brand({ className = "" }) {
  return (
    <div className={`text-ivory ${className}`}>
      <p className="font-display text-2xl leading-none tracking-[0.12em] uppercase">Property Rental</p>
      <p className="mt-2 flex items-center gap-3 text-sm text-seafoam">
        <span className="h-px w-8 bg-seafoam/50" />
        Management Portal
      </p>
    </div>
  );
}
