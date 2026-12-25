import { useEffect, useState } from "react";
import * as service from "../api/opportunities";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Container from "../components/layout/Container";
import Input from "../components/ui/Input";

const empty = { position: "", description: "", location: "", salary: "",
  required_experience: 0, required_skills: "", deadline: "", status: "OPEN" };
const fields = [["position", "Position"], ["description", "Description"], ["location", "Location"],
  ["salary", "Salary"], ["required_experience", "Experience (years)", "number"],
  ["required_skills", "Required skills"], ["deadline", "Deadline", "date"]];
const optional = ["salary", "required_skills"];
const toForm = (row) => ({ ...row, salary: row.salary ?? "", required_skills: row.required_skills ?? "",
  deadline: new Date(row.deadline).toLocaleDateString("en-CA") });

export default function ManageOpportunities() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const load = () => service.getMyOpportunities().then(setItems).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function run(action) {
    setError("");
    try {
      await action();
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  function submit(event) {
    event.preventDefault();
    run(async () => {
      if (form.id) await service.updateOpportunity(form.id, form);
      else await service.createOpportunity(form);
      setForm(empty);
    });
  }

  return (
    <Container className="max-w-4xl space-y-6 py-8">
      <h1 className="text-2xl font-bold">Manage Opportunities</h1>
      <Alert>{error}</Alert>
      <Card>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          {fields.map(([name, label, type = "text"]) => (
            <Input key={name} id={name} label={label} type={type} value={form[name]}
              required={!optional.includes(name)} min={type === "number" ? 0 : undefined}
              onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
          ))}
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit">{form.id ? "Update" : "Create"}</Button>
            {form.id && <Button type="button" variant="ghost" onClick={() => setForm(empty)}>Cancel</Button>}
          </div>
        </form>
      </Card>
      {items.length === 0 && <p className="text-slate-500">No opportunities yet.</p>}
      {items.map((item) => (
        <Card key={item.id} className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">{item.position}</h2>
            <p className="text-sm text-slate-500">{item.location} - {item.status}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setForm(toForm(item))}>Edit</Button>
            <Button variant="ghost" onClick={() => run(() => service.updateOpportunity(item.id,
              { ...toForm(item), status: item.status === "OPEN" ? "CLOSED" : "OPEN" }))}>
              {item.status === "OPEN" ? "Close" : "Reopen"}
            </Button>
            <Button variant="ghost" onClick={() => window.confirm("Delete this opportunity?") &&
              run(() => service.deleteOpportunity(item.id))}>Delete</Button>
          </div>
        </Card>
      ))}
    </Container>
  );
}