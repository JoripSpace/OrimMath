UPDATE forms SET title=replace(title,'레벨테스트','레벨 진단'),updated_at=unixepoch()*1000 WHERE title LIKE '%레벨테스트%';
