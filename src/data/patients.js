
const patientNames = [
  "Emila",
  "Robertson",
  "Karthick",
  "Harini",
  "Sri ram",
  "Nandha",
  "Fassi",
  "Karun",
  "Karthi",
  "Faizul"
];

const patientImages = [
  "https://i.pravatar.cc/300?img=47",
  "https://i.pravatar.cc/300?img=12",
  "https://i.pravatar.cc/300?img=11",
  "https://i.pravatar.cc/300?img=49",
  "https://i.pravatar.cc/300?img=13",
  "https://i.pravatar.cc/300?img=44",
  "https://i.pravatar.cc/300?img=32",
  "https://i.pravatar.cc/300?img=68",
  "https://i.pravatar.cc/300?img=59",
  "https://i.pravatar.cc/300?img=60"
];

const categories = [
  {
    key: "appointments",
    label: "Appointments",
    type: "Appointment"
  },
  {
    key: "opd",
    label: "OPD",
    type: "OPD"
  },
  {
    key: "ip",
    label: "IP Patient",
    type: "IP Patient"
  },
  {
    key: "referral",
    label: "Referral",
    type: "Referral"
  },
  {
    key: "pending",
    label: "Pending bills",
    type: "Pending Bill"
  }
];

const doctors = [
  "Dr. Smith",
  "Dr. Priya",
  "Dr. Kumar",
  "Dr. John",
  "Dr. Meera"
];

const conditions = [
  "Prenatal Checkup",
  "Blood Sugar Checkup",
  "Fever Checkup",
  "Pregnancy Checkup",
  "Medical Checkup",
  "General Consultation",
  "Heart Checkup",
  "Regular Health Checkup",
  "Dental Consultation",
  "Emergency Checkup"
];

const appointmentTimes = [
  "11:00 AM",
  "11:45 AM",
  "12:35 PM",
  "01:30 PM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "03:30 PM",
  "04:00 PM",
  "04:30 PM"
];

export const patientCategories = categories.map(
  (category, categoryIndex) => ({
    ...category,

    patients: patientNames.map((name, index) => {
      const id = categoryIndex * 10 + index + 1;

      const payment =
        category.key === "pending"
          ? "Pending"
          : index % 3 === 0
            ? "Pending"
            : "Paid";

      return {
        id,
        name,
        image: patientImages[index],

        uhid: `123456-${String(id).padStart(2, "0")}`,

        age: 23 + (index % 15),

        gender: index % 2 === 0 ? "Female" : "Male",

        category: category.type,

        condition: conditions[index],

        doctor: doctors[index % doctors.length],

        time: appointmentTimes[index],

        appointmentDate: "March 20, 2026",

        rescheduleTime: "11:30 AM",

        phone: `98765432${String(10 + index)}`,

        email: `${name.toLowerCase().replace(" ", ".")}@example.com`,

        visit: index + 1,

        payment,

        amount: 1500 + index * 250,

        pendingPayment:
          payment === "Pending"
            ? 1500 + index * 250
            : 0,

        status:
          category.key === "pending"
            ? "Payment Pending"
            : index === 0
              ? "High Priority"
              : "Scheduled",

        notes: "Patient record for front desk demonstration."
      };
    })
  })
);
