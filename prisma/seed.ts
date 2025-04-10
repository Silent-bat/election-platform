const { PrismaClient } = require('../src/generated/prisma');
const { hash } = require('bcryptjs');

// Use a different variable name to avoid conflicts with global prisma
const prismaClient = new PrismaClient();

// Define the Role enum to match what's in schema.prisma
const Role = {
  ADMIN: 'ADMIN',
  VOTER: 'VOTER'
};

async function main() {
  console.log('=== STARTING SEED PROCESS ===');
  console.log('Connecting to database...');
  
  try {
    // Check database connection
    const userCount = await prismaClient.user.count();
    console.log(`Database connected. Current number of users: ${userCount}`);
    
    console.log('Starting seed...');

    // Create admin user
    const adminPassword = await hash('admin123', 12);
    const admin = await prismaClient.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: {
        name: 'Admin User',
        email: 'admin@example.com',
        password: adminPassword,
        voterCardNumber: 'ADMIN001',
        role: Role.ADMIN,
      },
    });
    console.log('Created admin user:', admin.email);

    // Create second admin user
    const admin2 = await prismaClient.user.upsert({
      where: { email: 'supervisor@example.com' },
      update: {},
      create: {
        name: 'Electoral Supervisor',
        email: 'supervisor@example.com',
        password: adminPassword,
        voterCardNumber: 'ADMIN002',
        role: Role.ADMIN,
      },
    });
    console.log('Created second admin user:', admin2.email);

    // Create regular voters
    const voterPassword = await hash('password123', 12);
    const voters = [];
    
    // Cameroonian first and last names for voters
    const firstNames = [
      'Paul', 'Marie', 'Jean', 'Carine', 'Emmanuel', 'Vanessa', 'Serge', 'Patricia', 
      'Christian', 'Nicole', 'François', 'Sylvie', 'Jacques', 'Nadine', 'Michel', 'Yvette', 
      'Alain', 'Florence', 'Olivier', 'Esther'
    ];
    
    const lastNames = [
      'Biya', 'Mbala', 'Nkeng', 'Essono', 'Tchouta', 'Simo', 'Kamga', 'Etoundi', 
      'Meka', 'Ndo', 'Eyenga', 'Mbarga', 'Ndongo', 'Atangana', 'Nkoa', 'Etoa', 
      'Zambo', 'Bekolo', 'Njock', 'Mbongo'
    ];
    
    for (let i = 1; i <= 20; i++) {
      const firstName = firstNames[i - 1];
      const lastName = lastNames[i - 1];
      const fullName = `${firstName} ${lastName}`;
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`;
      
      const voter = await prismaClient.user.upsert({
        where: { email },
        update: {},
        create: {
          name: fullName,
          email,
          password: voterPassword,
          voterCardNumber: `VOTER${i.toString().padStart(3, '0')}`,
          role: Role.VOTER,
        },
      });
      voters.push(voter);
      console.log(`Created voter: ${voter.email}`);
    }

    // Create past presidential election
    const pastElection = await prismaClient.election.upsert({
      where: { id: 'past-election' },
      update: {},
      create: {
        id: 'past-election',
        title: 'Cameroon Presidential Election 2018',
        description: 'Cameroon presidential election of October 7, 2018 to elect the President of the Republic of Cameroon.',
        startDate: new Date('2018-10-07'),
        endDate: new Date('2018-10-07'),
        isActive: true,
      },
    });

    // Create past municipal election
    const pastMunicipalElection = await prismaClient.election.upsert({
      where: { id: 'past-municipal-election' },
      update: {},
      create: {
        id: 'past-municipal-election',
        title: 'Cameroon Municipal Elections 2020',
        description: 'Cameroon municipal elections of February 9, 2020 to elect municipal councilors.',
        startDate: new Date('2020-02-09'),
        endDate: new Date('2020-02-09'),
        isActive: true,
      },
    });

    // Create past legislative election
    const pastLegislativeElection = await prismaClient.election.upsert({
      where: { id: 'past-legislative-election' },
      update: {},
      create: {
        id: 'past-legislative-election',
        title: 'Cameroon Legislative Elections 2020',
        description: 'Cameroon legislative elections of February 9, 2020 to elect deputies to the National Assembly.',
        startDate: new Date('2020-02-09'),
        endDate: new Date('2020-02-09'),
        isActive: true,
      },
    });

    // Create future presidential election
    const upcomingElection = await prismaClient.election.upsert({
      where: { id: 'upcoming-election' },
      update: {},
      create: {
        id: 'upcoming-election',
        title: 'Cameroon Presidential Election 2025',
        description: 'Next Cameroon presidential election scheduled for 2025 to elect the President of the Republic.',
        startDate: new Date('2025-10-01'),
        endDate: new Date('2025-10-01'),
        isActive: true,
      },
    });

    // Create active regional election (fictional but based on current events)
    const activeElection = await prismaClient.election.upsert({
      where: { id: 'active-election' },
      update: {},
      create: {
        id: 'active-election',
        title: 'Cameroon Regional Elections 2024',
        description: 'Cameroon regional elections to elect regional councilors in the 10 regions of the country.',
        startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),  // 5 days in the past
        endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),   // 10 days in the future
        isActive: true,
      },
    });

    console.log('Created elections');

    // Candidates for 2018 presidential election
    const pastPresidentialCandidates = [
      {
        name: 'Paul Biya',
        party: 'CPDM - Cameroon People\'s Democratic Movement',
        description: 'Incumbent president, in power since 1982',
        image: 'https://upload.wikimedia.org/wikipedia/commons/5/59/Biya_2014.png',
      },
      {
        name: 'Maurice Kamto',
        party: 'MRC - Cameroon Renaissance Movement',
        description: 'Former minister, international jurist',
        image: 'https://upload.wikimedia.org/wikipedia/commons/1/15/Maurice_Kamto.jpg',
      },
      {
        name: 'Joshua Osih',
        party: 'SDF - Social Democratic Front',
        description: 'Politician and businessman',
        image: 'https://img.lemde.fr/2018/02/25/0/0/3966/2644/664/0/75/0/6df3b32_32166-1prgq4e.73rliggb9.jpg',
      },
      {
        name: 'Cabral Libii',
        party: 'UNIVERS - Cameroon Party for National Reconciliation',
        description: 'University professor and jurist',
        image: 'https://media-cdn.camfoot.com/2018/10/cabral-libii-e1538993210638.jpg',
      },
      {
        name: 'Akere Muna',
        party: 'FPD - Popular Front for Development',
        description: 'Lawyer and former president of Transparency International',
        image: 'https://pbs.twimg.com/profile_images/929079196901150720/_yKdysTh_400x400.jpg',
      },
    ];

    for (const candidateData of pastPresidentialCandidates) {
      await prismaClient.candidate.create({
        data: {
          ...candidateData,
          electionId: pastElection.id,
        },
      });
    }

    // Main parties for 2020 municipal and legislative elections
    const majorPartiesFor2020 = [
      {
        name: 'CPDM',
        party: 'Cameroon People\'s Democratic Movement',
        description: 'Ruling party led by Paul Biya',
        image: 'https://upload.wikimedia.org/wikipedia/fr/thumb/f/f7/Logo_RDPC.png/220px-Logo_RDPC.png',
      },
      {
        name: 'SDF',
        party: 'Social Democratic Front',
        description: 'Main opposition party founded by Ni John Fru Ndi',
        image: 'https://upload.wikimedia.org/wikipedia/en/7/75/Social_Democratic_Front.png',
      },
      {
        name: 'MRC',
        party: 'Cameroon Renaissance Movement',
        description: 'Opposition party led by Maurice Kamto',
        image: 'https://www.mrcparty.org/wp-content/uploads/2022/06/LOGO-MRC.png',
      },
      {
        name: 'UNDP',
        party: 'National Union for Democracy and Progress',
        description: 'Cameroonian political party',
        image: 'https://upload.wikimedia.org/wikipedia/fr/thumb/9/95/Logo_UNDP.svg/1200px-Logo_UNDP.svg.png',
      },
      {
        name: 'UPC',
        party: 'Union of the Peoples of Cameroon',
        description: 'Historical party founded by Ruben Um Nyobé',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Flag_of_the_UPC.svg/1200px-Flag_of_the_UPC.svg.png',
      },
    ];

    // Add parties as candidates for legislative elections
    for (const partyData of majorPartiesFor2020) {
      await prismaClient.candidate.create({
        data: {
          ...partyData,
          electionId: pastLegislativeElection.id,
        },
      });
    }

    // Add parties as candidates for municipal elections
    for (const partyData of majorPartiesFor2020) {
      await prismaClient.candidate.create({
        data: {
          ...partyData,
          electionId: pastMunicipalElection.id,
        },
      });
    }

    // Potential candidates for 2025 presidential election
    const upcomingPresidentialCandidates = [
      {
        name: 'Joshua Osih',
        party: 'SDF - Social Democratic Front',
        description: 'Opposition figure and SDF vice-president',
        image: 'https://img.lemde.fr/2018/02/25/0/0/3966/2644/664/0/75/0/6df3b32_32166-1prgq4e.73rliggb9.jpg',
      },
      {
        name: 'Maurice Kamto',
        party: 'MRC - Cameroon Renaissance Movement',
        description: 'Main opponent in the 2018 election',
        image: 'https://upload.wikimedia.org/wikipedia/commons/1/15/Maurice_Kamto.jpg',
      },
      {
        name: 'Cabral Libii',
        party: 'PCRN - Cameroon Party for National Reconciliation',
        description: 'Young politician who has gained popularity',
        image: 'https://media-cdn.camfoot.com/2018/10/cabral-libii-e1538993210638.jpg',
      },
      {
        name: 'Franck Emmanuel Biya',
        party: 'Independent / CPDM',
        description: 'Son of President Paul Biya',
        image: 'https://staticmedia.africanmanager.com/cache/i/9/a/8/c/59a8c8bc8a04498a8a8caa85c6ba6c99=fit=693=462/2023/01/Franck-Biya.jpg',
      }
    ];

    for (const candidateData of upcomingPresidentialCandidates) {
      await prismaClient.candidate.create({
        data: {
          ...candidateData,
          electionId: upcomingElection.id,
        },
      });
    }

    // Parties for regional elections (active)
    const partiesForRegionalElections = [
      {
        name: 'CPDM',
        party: 'Cameroon People\'s Democratic Movement',
        description: 'Ruling party present in all regions',
        image: 'https://upload.wikimedia.org/wikipedia/fr/thumb/f/f7/Logo_RDPC.png/220px-Logo_RDPC.png',
      },
      {
        name: 'SDF',
        party: 'Social Democratic Front',
        description: 'Strong in the Northwest and West regions',
        image: 'https://upload.wikimedia.org/wikipedia/en/7/75/Social_Democratic_Front.png',
      },
      {
        name: 'UNDP',
        party: 'National Union for Democracy and Progress',
        description: 'Mainly present in the North regions',
        image: 'https://upload.wikimedia.org/wikipedia/fr/thumb/9/95/Logo_UNDP.svg/1200px-Logo_UNDP.svg.png',
      },
      {
        name: 'UPC',
        party: 'Union of the Peoples of Cameroon',
        description: 'Historically strong in the Littoral region',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Flag_of_the_UPC.svg/1200px-Flag_of_the_UPC.svg.png',
      },
      {
        name: 'MRC',
        party: 'Cameroon Renaissance Movement',
        description: 'Present in several regions, including the Center and Littoral',
        image: 'https://www.mrcparty.org/wp-content/uploads/2022/06/LOGO-MRC.png',
      },
      {
        name: 'PCRN',
        party: 'Cameroon Party for National Reconciliation',
        description: 'Emerging party popular among youth',
        image: 'https://www.camerecole.org/PCRN-du-candidat-Cabral-Libii.jpg',
      }
    ];

    // Add parties as candidates for regional elections
    for (const partyData of partiesForRegionalElections) {
      await prismaClient.candidate.create({
        data: {
          ...partyData,
          electionId: activeElection.id,
        },
      });
    }
    
    console.log('Created candidates');
    
    // Simulate random votes for past elections to generate statistics
    // For presidential election 2018
    const pastCandidates = await prismaClient.candidate.findMany({
      where: { electionId: pastElection.id },
    });
    
    // Real-ish distribution - Paul Biya won with approximately 71% of votes
    const voteDistribution: Record<string, number> = {
      'Paul Biya': 0.71,
      'Maurice Kamto': 0.142,
      'Joshua Osih': 0.03,
      'Cabral Libii': 0.06,
      'Akere Muna': 0.015,
    };
    
    // Create votes for 80% of voters
    const participatingVoterCount = Math.floor(voters.length * 0.8);
    const participatingVoters = voters.slice(0, participatingVoterCount);
    
    for (const voter of participatingVoters) {
      // Determine which candidate gets the vote based on the distribution
      const r = Math.random();
      let cumulativeProbability = 0;
      let selectedCandidate = pastCandidates[0]; // default to first candidate
      
      for (const candidate of pastCandidates) {
        const probability = voteDistribution[candidate.name] || 0.01; // default small probability
        cumulativeProbability += probability;
        
        if (r <= cumulativeProbability) {
          selectedCandidate = candidate;
          break;
        }
      }
      
      // Create the vote
      await prismaClient.vote.create({
        data: {
          userId: voter.id,
          electionId: pastElection.id,
          candidateId: selectedCandidate.id,
        },
      });
    }
    
    console.log(`Created ${participatingVoterCount} votes for the presidential election`);
    
    console.log('Seed completed!');
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await prismaClient.$disconnect();
  }
}

main() 