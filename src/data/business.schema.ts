import { z } from "zod";

export const businessProfileSchema = z.object({
  name: z.string().trim().min(1),
  telephone: z.string().trim().min(1),
  telephoneDisplay: z.string().trim().min(1),
  address: z.object({
    streetAddress: z.string().trim().min(1),
    display: z.string().trim().min(1),
    shortDisplay: z.string().trim().min(1),
    locality: z.string().trim().min(1),
    region: z.string().trim().min(1),
    postalCode: z.string().trim().min(1),
    country: z.string().trim().min(2).max(2),
  }),
  location: z.object({
    latitude: z.number().finite(),
    longitude: z.number().finite(),
    googleMapsUrl: z.string().url(),
    mapEmbedUrl: z.string().url(),
  }),
  openingHours: z.object({
    display: z.string().trim().min(1),
    heroDisplay: z.string().trim().min(1),
    daysOfWeek: z
      .array(z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]))
      .min(1),
    opens: z.string().regex(/^\d{2}:\d{2}$/),
    closes: z.string().regex(/^\d{2}:\d{2}$/),
  }),
  instagramUrl: z.string().url(),
  googleRating: z.object({
    value: z.number().finite().min(0).max(5),
    count: z.number().int().nonnegative(),
  }),
});

export type BusinessProfile = z.infer<typeof businessProfileSchema>;
