-- Facturen hard-immutable maken op databaseniveau (fiscale integriteit).
-- Tot nu toe steunde "immutable" alleen op het ontbreken van schrijf-policies;
-- de service-role kon een uitgegeven factuur nog wijzigen. Deze trigger blokkeert
-- elke DELETE en elke wijziging van de FINANCIELE kern (nummer, bedragen, btw,
-- soort, boeking, data). De AVG-anonimisering mag wel: dat raakt uitsluitend de
-- persoonsgegevens (issuer_/recipient_-velden) en eventueel de FK's.

create or replace function public.invoices_protect()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'Facturen mogen niet verwijderd worden (fiscale bewaarplicht 7 jaar).';
  end if;

  if new.id         is distinct from old.id
     or new.booking_id is distinct from old.booking_id
     or new.kind       is distinct from old.kind
     or new.number     is distinct from old.number
     or new.issued_at  is distinct from old.issued_at
     or new.description is distinct from old.description
     or new.net        is distinct from old.net
     or new.vat_rate   is distinct from old.vat_rate
     or new.vat_amount is distinct from old.vat_amount
     or new.gross      is distinct from old.gross
     or new.vat_note   is distinct from old.vat_note
     or new.created_at is distinct from old.created_at
  then
    raise exception 'Factuurbedragen en -nummer zijn onveranderlijk; alleen anonimisering van persoonsgegevens is toegestaan.';
  end if;

  return new;
end;
$$;

drop trigger if exists invoices_immutable on public.invoices;
create trigger invoices_immutable
  before update or delete on public.invoices
  for each row execute function public.invoices_protect();
