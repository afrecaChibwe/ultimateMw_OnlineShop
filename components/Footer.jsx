export default function Footer() {
  return (
    <footer className="w-full border-t border-gray-200 bg-white py-6">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <p className="text-sm text-gray-600">
          © {new Date().getFullYear()} UltimateMw.
          All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
