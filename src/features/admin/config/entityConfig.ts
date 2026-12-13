import type { AdminEntityKey, EntityConfiguration } from '../../../types';

export const entityConfig = {
  countries: {
    fields: ['code', 'name', 'continent', 'official_language', 'is_schengen_zone_member'],
    required: ['code', 'name'],
    endpoint: '/countries'
  },
  airports: {
    fields: ['code', 'name', 'location', 'country_code', 'number_of_terminals'],
    required: ['code', 'name', 'country_code'],
    endpoint: '/airports'
  },
  airlines: {
    fields: ['name', 'iata_code', 'icao_code', 'headquarters', 'year_founded', 'base_airport_code'],
    required: ['name', 'iata_code', 'icao_code', 'base_airport_code'],
    endpoint: '/airlines'
  },
  flights: {
    fields: ['flight_number', 'departure_code', 'destination_code', 'departure_time',
      'arrival_time', 'total_seats', 'gate', 'terminal', 'airline_id', 'days_of_operation'],
    required: ['flight_number', 'departure_code', 'destination_code', 'departure_time', 'arrival_time'],
    endpoint: '/flights'
  },
  passengers: {
    fields: ['name', 'national_id', 'email', 'phone_number', 'nationality', 'is_vip',
      'address', 'date_of_birth', 'passport_number', 'gender', 'frequent_flyer_number'],
    required: ['name', 'national_id', 'email', 'phone_number', 'nationality'],
    endpoint: '/passengers'
  },
  promotions: {
    fields: ['promo_id', 'description', 'discount_percentage', 'start_date', 'end_date',
      'promo_code', 'min_purchase', 'max_discount', 'usage_limit'],
    required: ['promo_id', 'description', 'discount_percentage', 'start_date', 'end_date'],
    endpoint: '/promotions'
  },
  users: {
    fields: ['username', 'email', 'role', 'is_active'],
    required: ['username', 'email'],
    endpoint: '/users'
  }
} satisfies Record<AdminEntityKey, EntityConfiguration>;
