alter table public.challenges
  add constraint challenges_test_timestamps_non_empty_array
  check (
    case
      when jsonb_typeof(test_timestamps) = 'array'
        then jsonb_array_length(test_timestamps) > 0
      else false
    end
  );
