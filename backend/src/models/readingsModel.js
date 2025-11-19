import { supabase } from "../config/supabaseClient.js";

const TABLE = "sensor_readings";

function normalize(row) {
  if (!row) return row;
  return {
    ...row,
    temperature: row.temperature === null ? null : Number(row.temperature),
    threshold_value:
      row.threshold_value === null ? null : Number(row.threshold_value),
  };
}

export const ReadingsModel = {
  // Ubah bagian ini untuk mendukung pagination
  async list(page = 1, limit = 10) {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    // Tambahkan { count: 'exact' } untuk menghitung total data
    // Tambahkan .range(from, to) untuk membatasi data
    const { data, count, error } = await supabase
      .from(TABLE)
      .select("id, temperature, threshold_value, recorded_at", {
        count: "exact",
      })
      .order("recorded_at", { ascending: false })
      .range(from, to);

    if (error) throw error;

    // Kembalikan data beserta meta informasi pagination
    return {
      data: data.map(normalize),
      meta: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  },

  async latest() {
    const { data, error } = await supabase
      .from(TABLE)
      .select("id, temperature, threshold_value, recorded_at")
      .order("recorded_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return normalize(data);
  },

  async create(payload) {
    const { temperature, threshold_value } = payload;

    if (typeof temperature !== "number") {
      throw new Error("temperature must be a number");
    }

    const newRow = {
      temperature,
      threshold_value: threshold_value ?? null,
    };

    const { data, error } = await supabase
      .from(TABLE)
      .insert(newRow)
      .select("id, temperature, threshold_value, recorded_at")
      .single();

    if (error) throw error;
    return normalize(data);
  },
};
