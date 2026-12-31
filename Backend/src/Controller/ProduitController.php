<?php

namespace App\Controller;

use App\Dto\ProduitInput;
use App\Entity\Categorie;
use App\Entity\Fournisseur;
use App\Entity\Produit;
use App\Repository\ProduitRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/produits', format: 'json')]
#[IsGranted('ROLE_USER')]
final class ProduitController extends AbstractController
{
    public function __construct(private EntityManagerInterface $em)
    {
    }

    #[Route('', methods: ['GET'])]
    public function index(ProduitRepository $repository): JsonResponse
    {
        return $this->json(array_map($this->toArray(...), $repository->findBy([], ['nom' => 'ASC'])));
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['GET'])]
    public function show(Produit $produit): JsonResponse
    {
        return $this->json($this->toArray($produit));
    }

    #[Route('', methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function create(#[MapRequestPayload(acceptFormat: 'json')] ProduitInput $input): JsonResponse
    {
        return $this->save(new Produit(), $input, 201);
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['PUT'])]
    #[IsGranted('ROLE_ADMIN')]
    public function update(Produit $produit, #[MapRequestPayload(acceptFormat: 'json')] ProduitInput $input): JsonResponse
    {
        return $this->save($produit, $input, 200);
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    #[IsGranted('ROLE_ADMIN')]
    public function delete(Produit $produit): JsonResponse
    {
        if (!$produit->getMouvementStocks()->isEmpty()) {
            return $this->json(['message' => 'Ce produit a des mouvements de stock.'], 409);
        }

        $this->em->remove($produit);
        $this->em->flush();

        return new JsonResponse(null, 204);
    }

    private function save(Produit $produit, ProduitInput $input, int $status): JsonResponse
    {
        $existing = $this->em->getRepository(Produit::class)->findOneBy(['reference' => $input->reference]);
        if ($existing && $existing !== $produit) {
            return $this->json(['message' => 'Référence déjà utilisée.'], 409);
        }

        $categorie = $this->em->find(Categorie::class, $input->categorieId);
        if (!$categorie) {
            return $this->json(['message' => 'Catégorie introuvable.'], 422);
        }

        $fournisseur = null;
        if (null !== $input->fournisseurId) {
            $fournisseur = $this->em->find(Fournisseur::class, $input->fournisseurId);
            if (!$fournisseur) {
                return $this->json(['message' => 'Fournisseur introuvable.'], 422);
            }
        }

        $produit
            ->setNom($input->nom)
            ->setReference($input->reference)
            ->setPrixAchat($input->prixAchat)
            ->setPrixVente($input->prixVente)
            ->setSeuilAlerte($input->seuilAlerte)
            ->setCategorie($categorie)
            ->setFournisseur($fournisseur);

        $this->em->persist($produit);
        $this->em->flush();

        return $this->json($this->toArray($produit), $status);
    }

    private function toArray(Produit $produit): array
    {
        return [
            'id' => $produit->getId(),
            'nom' => $produit->getNom(),
            'reference' => $produit->getReference(),
            'prixAchat' => $produit->getPrixAchat(),
            'prixVente' => $produit->getPrixVente(),
            'seuilAlerte' => $produit->getSeuilAlerte(),
            'quantite' => $produit->getQuantite(),
            'alerte' => $produit->getQuantite() <= $produit->getSeuilAlerte(),
            'categorie' => ['id' => $produit->getCategorie()->getId(), 'nom' => $produit->getCategorie()->getNom()],
            'fournisseur' => $produit->getFournisseur()
                ? ['id' => $produit->getFournisseur()->getId(), 'nom' => $produit->getFournisseur()->getNom()]
                : null,
        ];
    }
}