'use client';

import { FormEvent, useState } from 'react';

type Json = Record<string, unknown> | null;

export default function HomePage() {
  const [projectId, setProjectId] = useState('');
  const [projectResponse, setProjectResponse] = useState<Json>(null);
  const [compatibilityResponse, setCompatibilityResponse] = useState<Json>(null);
  const [offersResponse, setOffersResponse] = useState<Json>(null);
  const [placesResponse, setPlacesResponse] = useState<Json>(null);
  const [incidentResponse, setIncidentResponse] = useState<Json>(null);

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    const payload = {
      name: data.get('name'),
      domain: data.get('domain'),
      goal: data.get('goal'),
      locale: data.get('locale'),
      country: data.get('country'),
      user_notes: data.get('user_notes')
    };

    const response = await fetch('/api/v1/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    setProjectResponse(result);
    if (response.ok && result.id) {
      setProjectId(String(result.id));
    }
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!projectId) return;

    const data = new FormData(event.currentTarget);

    await fetch(`/api/v1/projects/${projectId}/product`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_category: data.get('product_category'),
        manufacturer: data.get('manufacturer'),
        model: data.get('model'),
        year: Number(data.get('year')),
        measurements: {
          bb_shell_width: { value: Number(data.get('bb_shell_width')), unit: 'mm' },
          crank_spindle_diameter: { value: Number(data.get('crank_spindle_diameter')), unit: 'mm' }
        }
      })
    });
  }

  async function runCompatibility() {
    if (!projectId) return;
    const response = await fetch(`/api/v1/projects/${projectId}/compatibility-runs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action_key: 'replace_bottom_bracket' })
    });
    setCompatibilityResponse(await response.json());
  }

  async function loadOffers() {
    const response = await fetch('/api/v1/offers');
    setOffersResponse(await response.json());
  }

  async function loadPlaces() {
    const response = await fetch('/api/v1/places/nearby');
    setPlacesResponse(await response.json());
  }

  async function reportIncident() {
    if (!projectId) return;
    const response = await fetch('/api/v1/incidents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        project_id: projectId,
        category: 'compatibility',
        severity: 'medium',
        description: 'Información incompleta para confirmar estándar de pedalier.'
      })
    });
    setIncidentResponse(await response.json());
  }

  return (
    <main>
      <h1>DIY Guiado con Compatibilidad y Compras</h1>
      <p>
        MVP en Next.js basado en los documentos de requerimientos y estructura técnica: proyectos, perfil de
        producto, corrida de compatibilidad, ofertas, tiendas cercanas e incidentes.
      </p>

      <section>
        <h2>1) Crear proyecto</h2>
        <form className="grid" onSubmit={createProject}>
          <input name="name" placeholder="Nombre del proyecto" defaultValue="Cambiar bottom bracket" required />
          <select name="domain" defaultValue="bicycle">
            <option value="bicycle">Bicicleta</option>
            <option value="pc">PC</option>
            <option value="home_appliance">Electrodoméstico</option>
            <option value="other">Otro</option>
          </select>
          <select name="goal" defaultValue="repair">
            <option value="repair">Reparar</option>
            <option value="upgrade">Mejorar</option>
            <option value="maintenance">Mantenimiento</option>
          </select>
          <input name="locale" defaultValue="es-419" required />
          <input name="country" defaultValue="MX" required />
          <textarea name="user_notes" defaultValue="Crujido al pedalear fuerte." />
          <button type="submit">Crear proyecto</button>
        </form>
        {projectId && <p><strong>project_id:</strong> {projectId}</p>}
      </section>

      <section>
        <h2>2) Perfil de producto</h2>
        <form className="grid" onSubmit={saveProduct}>
          <input name="product_category" defaultValue="bicycle" required />
          <input name="manufacturer" defaultValue="Trek" required />
          <input name="model" defaultValue="Checkpoint ALR" required />
          <input name="year" defaultValue="2022" type="number" required />
          <input name="bb_shell_width" defaultValue="68" type="number" required />
          <input name="crank_spindle_diameter" defaultValue="24" type="number" required />
          <button type="submit" disabled={!projectId}>Guardar perfil</button>
        </form>
      </section>

      <section>
        <h2>3) Compatibilidad + compras + incidentes</h2>
        <div className="grid">
          <button onClick={runCompatibility} disabled={!projectId}>Correr compatibilidad</button>
          <button onClick={loadOffers}>Cargar ofertas</button>
          <button onClick={loadPlaces}>Buscar tiendas cercanas</button>
          <button onClick={reportIncident} disabled={!projectId}>Reportar incidente</button>
        </div>
      </section>

      <section>
        <h2>Respuestas API</h2>
        <div className="card-list">
          <div className="card"><strong>Proyecto</strong><pre>{JSON.stringify(projectResponse, null, 2)}</pre></div>
          <div className="card"><strong>Compatibilidad</strong><pre>{JSON.stringify(compatibilityResponse, null, 2)}</pre></div>
          <div className="card"><strong>Ofertas</strong><pre>{JSON.stringify(offersResponse, null, 2)}</pre></div>
          <div className="card"><strong>Tiendas cercanas</strong><pre>{JSON.stringify(placesResponse, null, 2)}</pre></div>
          <div className="card"><strong>Incidente</strong><pre>{JSON.stringify(incidentResponse, null, 2)}</pre></div>
        </div>
      </section>
    </main>
  );
}
