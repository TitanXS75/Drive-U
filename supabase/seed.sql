-- Initial Pune MVP Fare Rules Seed (Owner can edit anytime from Admin Website)

insert into public.fare_rules (
  city,
  service_type,
  base_fare_inr,
  base_distance_km,
  per_km_rate_inr,
  round_trip_multiplier,
  showroom_handling_fee_inr,
  night_surcharge_inr,
  minimum_fare_inr,
  is_active
)
values
  ('Pune', 'driver_for_my_car', 350.00, 10.00, 20.00, 1.80, 0.00, 150.00, 350.00, true),
  ('Pune', 'showroom_delivery', 500.00, 10.00, 25.00, 1.00, 250.00, 200.00, 650.00, true)
on conflict do nothing;
