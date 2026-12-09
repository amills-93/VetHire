<template>
  <span class="relative inline-block group">
    <span class="underline decoration-dotted decoration-neutral-400 cursor-help font-medium">
      <slot>{{ term }}</slot>
    </span>
    <span class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:flex group-focus:flex flex-col z-50 w-64 bg-black text-white text-[11px] p-2.5 shadow-lg pointer-events-none font-mono leading-snug">
      <span class="font-bold text-vh-yellow">{{ term }}</span>
      <span class="text-neutral-200 mt-0.5">{{ definition }}</span>
    </span>
  </span>
</template>

<script setup>
const props = defineProps({
  term: {
    type: String,
    required: true
  },
  customDefinition: {
    type: String,
    default: ''
  }
})

const ACRONYM_DICTIONARY = {
  'ITIL': 'Information Technology Infrastructure Library: Standard framework for IT service management and change approvals.',
  'ITIL change management': 'Information Technology Infrastructure Library change management: Formal process for requesting and approving IT system changes.',
  'NIST RMF': 'NIST Risk Management Framework: Federal standard (SP 800-37) for authorizing and operating secure information systems.',
  'ServiceNow': 'Enterprise cloud platform used for IT service management (ITSM), ticketing, and asset workflows.',
  'CISSP': 'Certified Information Systems Security Professional: Premier globally recognized cybersecurity credential.',
  'SLA': 'Service Level Agreement: Formal commitment between service provider and client defining uptime targets.',
  '99.997% uptime / SLAs': 'High-availability uptime commitment equivalent to less than 16 minutes of unplanned downtime per year.',
  'Vendor management': 'Overseeing third-party suppliers, contract negotiations, service delivery, and procurement SLAs.',
  'Budget planning': 'Forecasting, allocating, and tracking capital and operational expenditures for IT equipment and staff.',
  'DISA': 'Defense Information Systems Agency: Combat support agency providing IT and communications infrastructure.',
  'eMASS': 'Enterprise Mission Assurance Support Service: Web-based government tool for RMF package submission.',
  'CCRI': 'Command Cyber Readiness Inspection: Comprehensive DoD audit evaluating cybersecurity posture and compliance.',
  'TCNO': 'Time Compliance Network Order: Directives to apply security fixes or mitigate software vulnerabilities.',
  'IAVA': 'Information Assurance Vulnerability Alert: High-priority security vulnerability notification requiring immediate patch action.',
  'SDN': 'Software-Defined Networking: Modern architecture decoupling network control mechanisms from hardware routers.',
  'C4ISR': 'Command, Control, Communications, Computers, Intelligence, Surveillance, and Reconnaissance.',
  'SIPRNET': 'Secret Internet Protocol Router Network: Secure, classified packet-switched network run by DoD.',
  'SIEM': 'Security Information and Event Management: Centralized platform analyzing real-time security alerts from network hardware.'
}

const definition = computed(() => {
  if (props.customDefinition) return props.customDefinition
  return ACRONYM_DICTIONARY[props.term] || 'Industry technical standard or compliance framework.'
})
</script>
