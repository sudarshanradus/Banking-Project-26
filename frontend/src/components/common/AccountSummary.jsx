export default function AccountSummary({ customer }) {
  return (
    <dl className="details">
      <div>
        <dt>Account No</dt>
        <dd className="balance-value">{customer.accountNumber}</dd>
      </div>
      <div>
        <dt>Name</dt>
        <dd>
          {customer.name}
          {customer.isMinor && <span className="minor-badge">Minor</span>}
        </dd>
      </div>
      <div>
        <dt>Age / Gender</dt>
        <dd>{customer.age} / {customer.gender}</dd>
      </div>
      <div>
        <dt>Account Type</dt>
        <dd>{customer.accountType}</dd>
      </div>
      <div>
        <dt>Phone</dt>
        <dd>{customer.phone}</dd>
      </div>
      <div>
        <dt>Email</dt>
        <dd>{customer.email}</dd>
      </div>
      <div>
        <dt>Address</dt>
        <dd>{customer.address}</dd>
      </div>
      <div>
        <dt>Balance</dt>
        <dd className="balance-value">Rs.{Number(customer.balance).toFixed(2)}</dd>
      </div>
    </dl>
  );
}
