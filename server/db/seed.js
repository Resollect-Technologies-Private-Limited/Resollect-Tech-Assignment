const db = require('./database');

const indianNames = [
  'Aarav Sharma', 'Vivaan Patel', 'Aditya Singh', 'Vihaan Reddy', 'Arjun Nair',
  'Sai Kumar', 'Reyansh Gupta', 'Ayaan Mehta', 'Krishna Iyer', 'Ishaan Joshi',
  'Mohan Das', 'Rahul Verma', 'Amit Desai', 'Suresh Rao', 'Vijay Kulkarni',
  'Priya Sharma', 'Ananya Patel', 'Diya Singh', 'Isha Reddy', 'Kavya Nair',
  'Sneha Kumar', 'Pooja Gupta', 'Neha Mehta', 'Riya Iyer', 'Shruti Joshi',
  'Deepak Verma', 'Rajesh Desai', 'Manoj Rao', 'Sanjay Kulkarni', 'Arun Pillai',
  'Lakshmi Menon', 'Divya Bhat', 'Meera Hegde', 'Swati Kamath', 'Anjali Shenoy',
  'Rohan Chopra', 'Karan Malhotra', 'Nikhil Kapoor', 'Varun Khanna', 'Gaurav Bajaj',
  'Nisha Agarwal', 'Tanvi Bansal', 'Sakshi Mittal', 'Pallavi Saxena', 'Bhavna Tiwari',
  'Sunil Pandey', 'Ramesh Mishra', 'Ashok Dubey', 'Prakash Shukla', 'Dinesh Yadav'
];

const cities = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai',
  'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow',
  'Chandigarh', 'Kochi', 'Indore', 'Nagpur', 'Bhopal'
];

const areas = [
  'MG Road', 'Park Street', 'Jubilee Hills', 'Koramangala', 'Bandra West',
  'Connaught Place', 'Anna Nagar', 'Salt Lake', 'Aundh', 'Vastrapur',
  'Malviya Nagar', 'Marine Drive', 'Whitefield', 'Gachibowli', 'T Nagar'
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start, end) {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
}

function generatePhone() {
  return `+91 ${randomInt(70000, 99999)}${randomInt(10000, 99999)}`;
}

function generateEmail(name) {
  const parts = name.toLowerCase().split(' ');
  const domains = ['gmail.com', 'yahoo.co.in', 'outlook.com', 'rediffmail.com'];
  return `${parts[0]}.${parts[1]}${randomInt(1, 99)}@${domains[randomInt(0, domains.length - 1)]}`;
}

function calculateEMI(principal, annualRate, tenureMonths) {
  const monthlyRate = Math.floor(annualRate) / 12 / 100;
  if (monthlyRate === 0) return principal / tenureMonths;
  const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)
    / (Math.pow(1 + monthlyRate, tenureMonths) - 1);
  return Math.round(emi * 100) / 100;
}

function generateLoanNumber() {
  const prefix = 'LN';
  const year = randomInt(2020, 2024);
  const seq = String(randomInt(1, 9999)).padStart(4, '0');
  return `${prefix}${year}${seq}`;
}

function generateTransactionId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'TXN';
  for (let i = 0; i < 12; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

const loanStatuses = ['Active', 'Closed', 'Default', 'Pending'];
const paymentStatuses = ['Completed', 'Pending', 'Overdue', 'Failed'];

function seedDatabase() {
  return new Promise((resolve, reject) => {
    console.log('Seeding database...');

    const borrowerIds = [];
    const loanIds = [];
    const usedLoanNumbers = new Set();
    const usedTransactionIds = new Set();

    // Insert borrowers
    const borrowerStmt = db.prepare(
      'INSERT INTO borrowers (name, email, phone, address, credit_score) VALUES (?, ?, ?, ?, ?)'
    );

    let borrowersInserted = 0;
    for (let i = 0; i < 50; i++) {
      const name = indianNames[i];
      const email = generateEmail(name);
      const phone = generatePhone();
      const city = cities[randomInt(0, cities.length - 1)];
      const area = areas[randomInt(0, areas.length - 1)];
      const address = `${randomInt(1, 500)}, ${area}, ${city}`;
      const creditScore = randomInt(550, 850);

      borrowerStmt.run(name, email, phone, address, creditScore, function (err) {
        if (err) {
          console.error('Error inserting borrower:', err.message);
          return;
        }
        borrowerIds.push(this.lastID);
        borrowersInserted++;

        if (borrowersInserted === 50) {
          borrowerStmt.finalize();
          insertLoans();
        }
      });
    }

    function insertLoans() {
      const loanStmt = db.prepare(
        `INSERT INTO loans (borrower_id, loan_number, principal_amount, interest_rate, tenure_months, emi_amount, start_date, end_date, status, outstanding_amount)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      const principalOptions = [
        200000, 300000, 500000, 750000, 1000000, 1500000, 2000000,
        2500000, 3000000, 5000000, 7500000, 10000000
      ];

      const rateOptions = [8.5, 9.0, 9.5, 10.0, 10.5, 11.0, 11.5, 12.0, 12.5, 13.0, 13.5, 14.0];
      const tenureOptions = [12, 24, 36, 48, 60, 84, 120, 180, 240];

      let loansInserted = 0;
      for (let i = 0; i < 75; i++) {
        const borrowerId = borrowerIds[randomInt(0, borrowerIds.length - 1)];

        let loanNumber;
        do {
          loanNumber = generateLoanNumber();
        } while (usedLoanNumbers.has(loanNumber));
        usedLoanNumbers.add(loanNumber);

        const principal = principalOptions[randomInt(0, principalOptions.length - 1)];
        const rate = rateOptions[randomInt(0, rateOptions.length - 1)];
        const tenure = tenureOptions[randomInt(0, tenureOptions.length - 1)];
        const emi = calculateEMI(principal, rate, tenure);

        const startDate = randomDate(new Date('2020-01-01'), new Date('2024-06-01'));
        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + tenure);
        const endDateStr = endDate.toISOString().split('T')[0];

        const status = loanStatuses[randomInt(0, loanStatuses.length - 1)];
        let outstanding;
        if (status === 'Closed') {
          outstanding = 0;
        } else if (status === 'Default') {
          outstanding = principal * (randomInt(40, 90) / 100);
        } else {
          outstanding = principal * (randomInt(10, 95) / 100);
        }
        outstanding = Math.round(outstanding * 100) / 100;

        loanStmt.run(
          borrowerId, loanNumber, principal, rate, tenure, emi,
          startDate, endDateStr, status, outstanding,
          function (err) {
            if (err) {
              console.error('Error inserting loan:', err.message);
              return;
            }
            loanIds.push(this.lastID);
            loansInserted++;

            if (loansInserted === 75) {
              loanStmt.finalize();
              insertPayments();
            }
          }
        );
      }
    }

    function insertPayments() {
      const paymentStmt = db.prepare(
        `INSERT INTO payments (loan_id, amount, payment_date, due_date, status, transaction_id)
         VALUES (?, ?, ?, ?, ?, ?)`
      );

      // Pre-calculate payment data so we know the exact total
      const paymentData = [];
      for (let i = 0; i < loanIds.length; i++) {
        const loanId = loanIds[i];
        const numPayments = randomInt(5, 10);

        for (let j = 0; j < numPayments; j++) {
          const amount = randomInt(5000, 150000);
          const dueDate = randomDate(new Date('2020-02-01'), new Date('2025-01-01'));
          const paymentDate = Math.random() > 0.2
            ? dueDate
            : randomDate(new Date(dueDate), new Date(new Date(dueDate).getTime() + 30 * 24 * 60 * 60 * 1000));
          const status = paymentStatuses[randomInt(0, paymentStatuses.length - 1)];

          let txnId;
          do {
            txnId = generateTransactionId();
          } while (usedTransactionIds.has(txnId));
          usedTransactionIds.add(txnId);

          paymentData.push({ loanId, amount, paymentDate, dueDate, status, txnId });
        }
      }

      let paymentsInserted = 0;
      const totalPayments = paymentData.length;

      for (const p of paymentData) {
        paymentStmt.run(p.loanId, p.amount, p.paymentDate, p.dueDate, p.status, p.txnId, function (err) {
          if (err) {
            console.error('Error inserting payment:', err.message);
          }
          paymentsInserted++;

          if (paymentsInserted === totalPayments) {
            paymentStmt.finalize();
            console.log(`Seeded: ${borrowerIds.length} borrowers, ${loanIds.length} loans, ${paymentsInserted} payments`);
            resolve();
          }
        });
      }
    }
  });
}

module.exports = seedDatabase;
