export type Items = {
  barcode: string;
  book_id: string;
  status: string;
  tile: string;
  author: string;
};

export type Racks = {
  id: string;
  location_identifier: string;
  capacity: number;
  category: string;
  description?: string;
  created_at: string;
  books_count: number;
  available_slots: number;
  items?: Items[];
};

export type GetRacksResponse = {
  racks: Racks[];
  message: string;
};

export type CreateRackRequest = {
  location_identifier: string;
  capacity?: number;
  category?: string;
  description?: string;
};

export type CreateRackResponse = {
  rack?: Racks;
  message: string;
};

export type GetRackByIdResponse = {
  message: string;
  rack?: Racks;
};

export type UpdateRackRequest = {
  location_identifier?: string;
  capacity?: number;
  category?: string;
  description?: string;
};
