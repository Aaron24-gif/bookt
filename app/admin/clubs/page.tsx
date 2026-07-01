"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Toast from "@/components/ui/Toast";

export default function AdminClubs() {
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [clubs, setClubs] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingClub, setEditingClub] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    description: "",
    rating: 4.5,
    image_url: "",
    is_active: true,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);

  useEffect(() => {
    fetchClubs();
  }, []);

  async function fetchClubs() {
    const { data } = await supabase.from("clubs").select("*").order("created_at", { ascending: false });
    if (data) setClubs(data);
    setLoading(false);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));

    // Upload to Supabase Storage
    setUploading(true);
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const { data, error } = await supabase.storage
      .from("club-images")
      .upload(fileName, file);

    if (error) {
      setToast({ msg: "Upload failed: " + error.message, type: "error" });
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from("club-images")
      .getPublicUrl(fileName);

    setFormData({ ...formData, image_url: publicUrl });
    setUploading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    if (editingClub) {
      // Update existing club
      const { error } = await supabase
        .from("clubs")
        .update(formData)
        .eq("id", editingClub.id);

      if (error) {
        setToast({ msg: "Update failed: " + error.message, type: "error" });
      } else {
        setToast({ msg: "Club updated successfully!", type: "success" });
        setShowForm(false);
        setEditingClub(null);
        fetchClubs();
      }
    } else {
      // Add new club
      const { error } = await supabase.from("clubs").insert([formData]);

      if (error) {
        setToast({ msg: "Add failed: " + error.message, type: "error" });
      } else {
        setToast({ msg: "Club added successfully!", type: "success" });
        setShowForm(false);
        fetchClubs();
      }
    }

    setFormData({ name: "", location: "", description: "", rating: 4.5, image_url: "", is_active: true });
    setImageFile(null);
    setImagePreview("");
    setLoading(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this club?")) return;

    const { error } = await supabase.from("clubs").delete().eq("id", id);

    if (error) {
      setToast({ msg: "Delete failed: " + error.message, type: "error" });
    } else {
      setToast({ msg: "Club deleted!", type: "success" });
      fetchClubs();
    }
  }

  function handleEdit(club: any) {
    setEditingClub(club);
    setFormData({
      name: club.name,
      location: club.location,
      description: club.description || "",
      rating: club.rating,
      image_url: club.image_url || "",
      is_active: club.is_active,
    });
    setImagePreview(club.image_url);
    setShowForm(true);
  }

  if (loading) return <LoadingSpinner />;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/admin" style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>? Back to Admin</Link>
          <Link href="/" style={{ color: "#D4AF37", textDecoration: "none" }}>View Site</Link>
        </div>
      </nav>

      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>?? Manage Clubs</h1>
            <p style={{ color: "#9ca3af" }}>Add, edit, or remove clubs from your platform</p>
          </div>
          <button
            onClick={() => { setShowForm(true); setEditingClub(null); setFormData({ name: "", location: "", description: "", rating: 4.5, image_url: "", is_active: true }); setImagePreview(""); }}
            style={{ background: "#D4AF37", color: "#000", border: "none", borderRadius: "0.75rem", padding: "1rem 2rem", fontWeight: "bold", cursor: "pointer", transition: "all 0.3s" }}
          >
            + Add New Club
          </button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", marginBottom: "3rem" }}>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "1.5rem" }}>{editingClub ? "Edit Club" : "Add New Club"}</h2>
            
            <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1.5rem" }}>
              <div>
                <label style={{ display: "block", color: "#D4AF37", marginBottom: "0.5rem", fontWeight: 500 }}>Club Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: "100%", background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1rem", color: "#fff", fontSize: "1rem", outline: "none" }}
                  placeholder="e.g., Cubana Abuja"
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#D4AF37", marginBottom: "0.5rem", fontWeight: 500 }}>Location *</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  style={{ width: "100%", background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1rem", color: "#fff", fontSize: "1rem", outline: "none" }}
                  placeholder="e.g., Abuja, Nigeria"
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#D4AF37", marginBottom: "0.5rem", fontWeight: 500 }}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ width: "100%", background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1rem", color: "#fff", fontSize: "1rem", outline: "none", minHeight: "100px" }}
                  placeholder="Describe the club..."
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#D4AF37", marginBottom: "0.5rem", fontWeight: 500 }}>Rating (1-5)</label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={formData.rating}
                  onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
                  style={{ width: "100%", background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1rem", color: "#fff", fontSize: "1rem", outline: "none" }}
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#D4AF37", marginBottom: "0.5rem", fontWeight: 500 }}>Image URL</label>
                <input
                  type="text"
                  value={formData.image_url}
                  onChange={(e) => { setFormData({ ...formData, image_url: e.target.value }); setImagePreview(e.target.value); }}
                  style={{ width: "100%", background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1rem", color: "#fff", fontSize: "1rem", outline: "none" }}
                  placeholder="https://... (paste any image URL)"
                />
                <p style={{ color: "#6b7280", fontSize: "0.75rem", margin: "0.4rem 0 0.75rem" }}>— or upload a file —</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  style={{ width: "100%", background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1rem", color: "#fff", fontSize: "1rem" }}
                />
                {uploading && <p style={{ color: "#D4AF37", marginTop: "0.5rem" }}>Uploading image...</p>}
                {imagePreview && (
                  <img src={imagePreview} alt="Preview" style={{ marginTop: "1rem", maxWidth: "300px", borderRadius: "0.5rem", border: "1px solid rgba(212,175,55,0.3)" }} />
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  style={{ width: "20px", height: "20px" }}
                />
                <label style={{ color: "#9ca3af" }}>Active (show on website)</label>
              </div>

              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                <button
                  type="submit"
                  disabled={loading || uploading}
                  style={{ flex: 1, background: loading || uploading ? "#374151" : "#D4AF37", color: loading || uploading ? "#6b7280" : "#000", border: "none", borderRadius: "0.75rem", padding: "1rem", fontWeight: "bold", cursor: loading || uploading ? "not-allowed" : "pointer", transition: "all 0.3s" }}
                >
                  {loading ? "Saving..." : editingClub ? "Update Club" : "Add Club"}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditingClub(null); setFormData({ name: "", location: "", description: "", rating: 4.5, image_url: "", is_active: true }); setImagePreview(""); }}
                  style={{ flex: 1, background: "transparent", color: "#9ca3af", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1rem", fontWeight: "bold", cursor: "pointer", transition: "all 0.3s" }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Clubs List */}
        <div style={{ display: "grid", gap: "1.5rem" }}>
          {clubs.map((club) => (
            <div key={club.id} style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "1.5rem", display: "flex", alignItems: "center", gap: "1.5rem", flexWrap: "wrap" }}>
              <img src={club.image_url || "https://via.placeholder.com/100"} alt={club.name} style={{ width: "100px", height: "100px", objectFit: "cover", borderRadius: "0.5rem" }} />
              <div style={{ flex: 1, minWidth: "200px" }}>
                <h3 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#fff", marginBottom: "0.25rem" }}>{club.name}</h3>
                <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "0.5rem" }}>{club.location}</p>
                <div style={{ display: "flex", gap: "1rem", fontSize: "0.875rem" }}>
                  <span style={{ color: "#D4AF37" }}>? {club.rating}</span>
                  <span style={{ color: club.is_active ? "#10b981" : "#ef4444" }}>{club.is_active ? "? Active" : "? Inactive"}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button onClick={() => handleEdit(club)} style={{ background: "#D4AF37", color: "#000", border: "none", borderRadius: "0.5rem", padding: "0.5rem 1rem", fontWeight: "bold", cursor: "pointer", transition: "all 0.3s" }}>Edit</button>
                <button onClick={() => handleDelete(club.id)} style={{ background: "#ef4444", color: "#fff", border: "none", borderRadius: "0.5rem", padding: "0.5rem 1rem", fontWeight: "bold", cursor: "pointer", transition: "all 0.3s" }}>Delete</button>
              </div>
            </div>
          ))}
        </div>

        {clubs.length === 0 && (
          <div style={{ textAlign: "center", padding: "4rem", color: "#9ca3af" }}>
            <p style={{ fontSize: "1.25rem" }}>No clubs yet. Click "Add New Club" to get started!</p>
          </div>
        )}
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}
