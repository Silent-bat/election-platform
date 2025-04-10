-- Compter le nombre d'élections
SELECT COUNT(*) as elections_count FROM "Election";

-- Lister les élections
SELECT id, title FROM "Election";

-- Compter le nombre de candidats
SELECT COUNT(*) as candidates_count FROM "Candidate";

-- Compter le nombre de votes
SELECT COUNT(*) as votes_count FROM "Vote";

-- Vérifier le nombre d'élections par titre
SELECT title, "startDate", "endDate" FROM "Election";

-- Compter le nombre de candidats par élection
SELECT e.title as election, COUNT(c.id) as candidates_count 
FROM "Candidate" c
JOIN "Election" e ON c.electionId = e.id
GROUP BY e.title;

-- Compter le nombre de votes par élection
SELECT e.title as election, COUNT(v.id) as votes_count 
FROM "Vote" v
JOIN "Election" e ON v.electionId = e.id
GROUP BY e.title;

-- Compter le nombre de votes par candidat dans l'élection présidentielle 2018
SELECT c.name as candidate, c.party, COUNT(v.id) as votes_count 
FROM "Vote" v
JOIN "Candidate" c ON v.candidateId = c.id
JOIN "Election" e ON v.electionId = e.id
WHERE e.title = 'Cameroon Presidential Election 2018'
GROUP BY c.name, c.party
ORDER BY votes_count DESC; -- Compter le nombre de candidats
SELECT COUNT(*) as candidates_count FROM "Candidate";

-- Compter le nombre de votes
SELECT COUNT(*) as votes_count FROM "Vote";
