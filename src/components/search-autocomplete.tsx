"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { formatCurrency } from "@/lib/format";

type Suggestion = { id: string; slug: string; name: string; image: string; price: number };

export function SearchAutocomplete() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  // Fetch con debounce de 300ms + cancellation flag para evitar race conditions
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/sugerencias?q=${encodeURIComponent(query.trim())}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: Suggestion[] = await res.json();
        if (!cancelled) {
          setSuggestions(data);
          setOpen(data.length > 0);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
          setOpen(false);
        }
      }
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [query]);

  // Cerrar al hacer clic afuera
  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, suggestions.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    if (activeIndex >= 0 && activeIndex < suggestions.length && suggestions[activeIndex]) {
      e.preventDefault();
      router.push(`/producto/${suggestions[activeIndex].slug}`);
      setOpen(false);
    } else if (activeIndex === suggestions.length) {
      // "Ver todos los resultados" is active
      e.preventDefault();
      router.push(`/buscar?q=${encodeURIComponent(query.trim())}`);
      setOpen(false);
    }
    // Otherwise: form submits normally
    setOpen(false);
    setActiveIndex(-1);
  }

  function selectSuggestion(slug: string) {
    setOpen(false);
    setActiveIndex(-1);
    router.push(`/producto/${slug}`);
  }

  return (
    <form className="search" action="/buscar" onSubmit={handleSubmit} ref={formRef}>
      <input
        name="q"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setActiveIndex(-1); }}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-label="Buscar productos"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-controls="search-suggestions"
        aria-activedescendant={
          activeIndex >= 0 && activeIndex < suggestions.length ? `suggestion-${activeIndex}` :
          activeIndex === suggestions.length ? "suggestion-all" :
          undefined
        }
        placeholder="¿Qué estás buscando? Ej: bulón 8.8, discos, bocallaves"
        autoComplete="off"
      />
      {open && (
        <ul id="search-suggestions" className="search-suggestions" role="listbox">
          {suggestions.length === 0 ? (
            <li className="search-suggestion-empty">No encontramos coincidencias</li>
          ) : suggestions.map((s, i) => (
            <li
              key={s.id}
              id={`suggestion-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              className={`search-suggestion${i === activeIndex ? " active" : ""}`}
              onMouseDown={() => selectSuggestion(s.slug)}
              onMouseMove={() => setActiveIndex(i)}
            >
              <img src={s.image} alt="" className="search-suggestion-img" />
              <span className="search-suggestion-name">{s.name}</span>
              <span className="search-suggestion-price">{formatCurrency(s.price)}</span>
            </li>
          ))}
          <li
            id="suggestion-all"
            role="option"
            aria-selected={activeIndex === suggestions.length}
            className={`search-suggestion-all${activeIndex === suggestions.length ? " active" : ""}`}
            onMouseDown={() => { setOpen(false); router.push(`/buscar?q=${encodeURIComponent(query.trim())}`); }}
            onMouseMove={() => setActiveIndex(suggestions.length)}
          >
            <a href={`/buscar?q=${encodeURIComponent(query.trim())}`}>Ver todos los resultados →</a>
          </li>
        </ul>
      )}
      <button type="submit" aria-label="Buscar"><Search size={20} /></button>
    </form>
  );
}
