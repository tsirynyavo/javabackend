import { Router, Request, Response } from 'express';
import pool from '../db';

const router = Router();

// Types
interface Employe {
  numEmp?: number;
  nom: string;
  salaire: number;
  obs?: string;
}

// Créer la table automatiquement
const createTable = async (): Promise<void> => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS employe (
      numEmp INT AUTO_INCREMENT PRIMARY KEY,
      nom VARCHAR(100) NOT NULL,
      salaire DECIMAL(10,2) NOT NULL,
      obs VARCHAR(20)
    )
  `);
};
createTable();

// Fonction utilitaire pour calculer obs
const getObs = (salaire: number): string => {
  if (salaire < 1000) return 'médiocre';
  if (salaire <= 5000) return 'moyen';
  return 'grand';
};

// GET - tous les employés
router.get('/', async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query('SELECT * FROM employe');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// GET - statistiques
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query(
      'SELECT SUM(salaire) as total, MIN(salaire) as min, MAX(salaire) as max FROM employe'
    );
    res.json((rows as any[])[0]);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// POST - ajouter un employé
router.post('/', async (req: Request, res: Response) => {
  try {
    const { nom, salaire }: Employe = req.body;
    const obs = getObs(salaire);
    await pool.query(
      'INSERT INTO employe (nom, salaire, obs) VALUES (?, ?, ?)',
      [nom, salaire, obs]
    );
    res.json({ message: 'Employé ajouté !' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// PUT - modifier un employé
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { nom, salaire }: Employe = req.body;
    const obs = getObs(salaire);
    await pool.query(
      'UPDATE employe SET nom=?, salaire=?, obs=? WHERE numEmp=?',
      [nom, salaire, obs, req.params.id]
    );
    res.json({ message: 'Employé modifié !' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// DELETE - supprimer un employé
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await pool.query('DELETE FROM employe WHERE numEmp=?', [req.params.id]);
    res.json({ message: 'Employé supprimé !' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

export default router;