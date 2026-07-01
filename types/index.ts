export type Club = {
  id: number;
  name: string;
  location: string;
  description: string | null;
  image_url: string | null;
  rating: number | null;
  is_active: boolean;
  created_at: string;
};

export type Table = {
  id: number;
  club_id: number;
  name: string; // "Regular", "VIP", "VVIP"
  min_spend: number;
  capacity: number | null;
  image_url: string | null;
  available_days: string[] | null;
  created_at: string;
};

export type Ad = {
  id: number;
  club_id: number;
  title: string;
  image_url: string;
  link: string | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  created_at: string;
};