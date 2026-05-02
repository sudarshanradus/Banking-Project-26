-- Fix transaction type check constraint to include GOAL types
ALTER TABLE bank_transaction DROP CONSTRAINT IF EXISTS bank_transaction_type_check;
ALTER TABLE bank_transaction ADD CONSTRAINT bank_transaction_type_check 
CHECK (type IN ('OPENING_BALANCE', 'DEPOSIT', 'WITHDRAW', 'TRANSFER_SENT', 'TRANSFER_RECEIVED', 'GOAL_DEPOSIT', 'GOAL_WITHDRAWAL'));