<?php

namespace App\Controller;

use App\Dto\MouvementStockInput;
use App\Entity\MouvementStock;
use App\Entity\Produit;
use App\Entity\User;
use App\Repository\MouvementStockRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/mouvements-stock', format: 'json')]
#[IsGranted('ROLE_USER')]
final class MouvementStockController extends AbstractController
{
    #[Route('', methods: ['GET'])]
    public function index(MouvementStockRepository $repository): JsonResponse
    {
        return $this->json(array_map(
            $this->toArray(...),
            $repository->findBy([], ['dateMouvement' => 'DESC']),
        ));
    }

    #[Route('', methods: ['POST'])]
    public function create(
        #[MapRequestPayload(acceptFormat: 'json')] MouvementStockInput $input,
        EntityManagerInterface $em,
        #[CurrentUser] User $user,
    ): JsonResponse {
        $produit = $em->find(Produit::class, $input->produitId);
        if (!$produit) {
            return $this->json(['message' => 'Produit introuvable.'], 422);
        }

        $mouvement = (new MouvementStock())
            ->setUtilisateur($user)
            ->setDateMouvement(new \DateTimeImmutable());
        $this->remplir($mouvement, $input, $produit);
        $this->ajusterStock($produit, $this->variation($mouvement));

        if ($produit->getQuantite() < 0) {
            return $this->json(['message' => 'Stock insuffisant.'], 409);
        }

        $em->persist($mouvement);
        $em->flush();

        return $this->json($this->toArray($mouvement), 201);
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['GET'])]
    public function show(MouvementStock $mouvement): JsonResponse
    {
        return $this->json($this->toArray($mouvement));
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['PUT'])]
    public function update(
        MouvementStock $mouvement,
        #[MapRequestPayload(acceptFormat: 'json')] MouvementStockInput $input,
        EntityManagerInterface $em,
    ): JsonResponse {
        $produit = $em->find(Produit::class, $input->produitId);
        if (!$produit) {
            return $this->json(['message' => 'Produit introuvable.'], 422);
        }

        $ancienProduit = $mouvement->getProduit();
        $this->ajusterStock($ancienProduit, -$this->variation($mouvement));
        $this->remplir($mouvement, $input, $produit);
        $this->ajusterStock($produit, $this->variation($mouvement));

        if ($ancienProduit->getQuantite() < 0 || $produit->getQuantite() < 0) {
            return $this->json(['message' => 'Stock insuffisant.'], 409);
        }

        $em->flush();

        return $this->json($this->toArray($mouvement));
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    public function delete(MouvementStock $mouvement, EntityManagerInterface $em): JsonResponse
    {
        $produit = $mouvement->getProduit();
        $this->ajusterStock($produit, -$this->variation($mouvement));

        if ($produit->getQuantite() < 0) {
            return $this->json(['message' => 'Suppression impossible : stock négatif.'], 409);
        }

        $em->remove($mouvement);
        $em->flush();

        return new JsonResponse(null, 204);
    }

    private function remplir(MouvementStock $mouvement, MouvementStockInput $input, Produit $produit): void
    {
        $mouvement
            ->setProduit($produit)
            ->setType($input->type)
            ->setQuantite($input->quantite)
            ->setMotif($input->motif);
    }

    private function toArray(MouvementStock $mouvement): array
    {
        $produit = $mouvement->getProduit();

        return [
            'id' => $mouvement->getId(),
            'type' => $mouvement->getType(),
            'quantite' => $mouvement->getQuantite(),
            'dateMouvement' => $mouvement->getDateMouvement()->format(\DateTimeInterface::ATOM),
            'motif' => $mouvement->getMotif(),
            'produit' => ['id' => $produit->getId(), 'nom' => $produit->getNom()],
            'utilisateur' => ['id' => $mouvement->getUtilisateur()->getId(), 'nom' => $mouvement->getUtilisateur()->getNom()],
        ];
    }

    private function variation(MouvementStock $mouvement): int
    {
        return match ($mouvement->getType()) {
            'ENTREE' => $mouvement->getQuantite(),
            'SORTIE' => -$mouvement->getQuantite(),
            default => throw new \InvalidArgumentException('Type de mouvement invalide.'),
        };
    }

    private function ajusterStock(Produit $produit, int $variation): void
    {
        $produit->setQuantite($produit->getQuantite() + $variation);
    }
}