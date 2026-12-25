export interface UnsplashPhoto {
  id: string;
  created_at: string;
  updated_at: string;
  promoted_at: string | null;
  width: number;
  height: number;
  color: string | null;
  blur_hash: string | null;
  description: string | null;
  alt_description: string | null;
  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
    small_s3?: string;
  };
  links: {
    self: string;
    html: string;
    download: string;
    download_location: string;
  };
  likes: number;
  // Raw statistics from API (when stats=true)
  statistics?: {
    downloads?: {
      total: number;
    };
    views?: {
      total: number;
    };
    likes?: {
      total: number;
    };
  };
  // Enhanced fields for better display
  stats?: {
    downloads: number;
    views: number;
  };
  location?: {
    name: string | null;
    city: string | null;
    country: string | null;
    position?: {
      latitude: number | null;
      longitude: number | null;
    };
  };
  exif?: {
    make: string | null;
    model: string | null;
    name: string | null;
    exposure_time: string | null;
    aperture: string | null;
    focal_length: string | null;
    iso: number | null;
  };
  user: {
    id: string;
    username: string;
    name: string;
    first_name: string;
    last_name: string | null;
    twitter_username: string | null;
    portfolio_url: string | null;
    bio: string | null;
    location: string | null;
    links: {
      self: string;
      html: string;
      photos: string;
      likes: string;
      portfolio: string;
      following: string;
      followers: string;
    };
    profile_image: {
      small: string;
      medium: string;
      large: string;
    };
    instagram_username: string | null;
    total_collections: number;
    total_likes: number;
    total_photos: number;
    accepted_tos: boolean;
    for_hire: boolean;
    social: {
      instagram_username: string | null;
      portfolio_url: string | null;
      twitter_username: string | null;
      paypal_email: string | null;
    };
  };
}

export interface PhotosByYear {
  [year: string]: UnsplashPhoto[];
}

// Cloudinary Photo Interface
export interface CloudinaryPhoto {
  asset_id?: string;
  public_id: string;
  created_at: string;
  updated_at?: string;
  width: number;
  height: number;
  format?: string;
  resource_type?: string;
  type?: string;
  url?: string;
  secure_url: string;
  bytes?: number;
  tags?: string[];
  colors?: Array<[string, number]>;
  context?: {
    custom?: {
      caption?: string;
      alt?: string;
      location?: {
        name?: string;
        city?: string;
        country?: string;
      };
      [key: string]: any;
    };
  };
  metadata?: {
    [key: string]: any;
  };
  image_metadata?: {
    Make?: string;
    Model?: string;
    ExposureTime?: string;
    FNumber?: string;
    FocalLength?: string;
    ISO?: number;
    DateTimeOriginal?: string;
    Orientation?: number;
    ColorSpace?: string;
    [key: string]: any;
  };
  // Add any other Cloudinary-specific fields as needed
}

// Photo Provider Type
export type PhotoProvider = "unsplash" | "cloudinary" | "r2";

// Generic Photo interface that works with both providers
export interface Photo {
  id: string;
  provider: PhotoProvider;
  created_at: string;
  updated_at?: string;
  width: number;
  height: number;
  color?: string | null;
  blur_hash?: string | null;
  description?: string | null;
  alt_description?: string | null;
  format?: string;
  bytes?: number;
  tags?: string[];
  urls: {
    raw?: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  links?: {
    self?: string;
    html?: string;
    download?: string;
    download_location?: string;
  };
  likes?: number;
  stats?: {
    downloads?: number;
    views?: number;
  };
  location?: {
    name?: string | null;
    city?: string | null;
    country?: string | null;
    position?: {
      latitude?: number | null;
      longitude?: number | null;
    };
  };
  exif?: {
    make?: string | null;
    model?: string | null;
    name?: string | null;
    exposure_time?: string | null;
    aperture?: string | null;
    focal_length?: string | null;
    iso?: number | null;
  };
  user?: {
    id?: string;
    username?: string;
    name?: string;
    profile_image?: {
      small?: string;
      medium?: string;
      large?: string;
    };
    links?: {
      self?: string;
      html?: string;
      photos?: string;
      likes?: string;
      portfolio?: string;
      following?: string;
      followers?: string;
    };
  };
  // Original data from the provider
  originalData?: UnsplashPhoto | CloudinaryPhoto;
  // Set on the built-in sample photos `fallback-provider` returns when every
  // real provider has failed. It is a plain field rather than a symbol or an id
  // prefix so it survives the trip through `public/photos-data.json`, and it is
  // not derived from the id because a sample id can also be a real Unsplash id.
  isFallback?: boolean;
}
