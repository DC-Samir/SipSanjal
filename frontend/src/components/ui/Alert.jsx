const styles = {
  error: "border-red-200 bg-red-50 text-red-700",
  success: "border-green-200 bg-green-50 text-green-700",
};
export default function Alert({ type = "error", children }) {
  if (!children) return null;
  return (
    <div
      role={type === "success" ? "status" : "alert"}
      className={`admin-alert admin-alert-${type} rounded-lg border px-4 py-3 text-sm ${styles[type]}`}
    >
      {children}
    </div>
  );
}
