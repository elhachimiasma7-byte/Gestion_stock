<?php

namespace App\Controller;

use App\Dto\FournisseurInput;
use App\Entity\Fournisseur;
use App\Repository\FournisseurRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/fournisseurs', format: 'json')]
#[IsGranted('ROLE_USER')]
final class FournisseurController extends AbstractController
{
    public function __construct(private EntityManagerInterface $em)
    {
    }

    #[Route('', methods: ['GET'])]
    public function index(FournisseurRepository $repository): JsonResponse
    {
        return $this->json(array_map($this->toArray(...), $repository->findBy([], ['nom' => 'ASC'])));
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['GET'])]
    public function show(Fournisseur $fournisseur): JsonResponse
    {
        return $this->json($this->toArray($fournisseur));
    }

    #[Route('', methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function create(#[MapRequestPayload(acceptFormat: 'json')] FournisseurInput $input): JsonResponse
    {
        return $this->save(new Fournisseur(), $input, 201);
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['PUT'])]
    #[IsGranted('ROLE_ADMIN')]
    public function update(Fournisseur $fournisseur, #[MapRequestPayload(acceptFormat: 'json')] FournisseurInput $input): JsonResponse
    {
        return $this->save($fournisseur, $input, 200);
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    #[IsGranted('ROLE_ADMIN')]
    public function delete(Fournisseur $fournisseur): JsonResponse
    {
        if (!$fournisseur->getProduits()->isEmpty()) {
            return $this->json(['message' => 'Ce fournisseur a des produits.'], 409);
        }

        $this->em->remove($fournisseur);
        $this->em->flush();

        return new JsonResponse(null, 204);
    }

    private function save(Fournisseur $fournisseur, FournisseurInput $input, int $status): JsonResponse
    {
        $fournisseur
            ->setNom($input->nom)
            ->setTelephone($input->telephone)
            ->setEmail($input->email)
            ->setAdresse($input->adresse);

        $this->em->persist($fournisseur);
        $this->em->flush();

        return $this->json($this->toArray($fournisseur), $status);
    }

    private function toArray(Fournisseur $fournisseur): array
    {
        return [
            'id' => $fournisseur->getId(),
            'nom' => $fournisseur->getNom(),
            'telephone' => $fournisseur->getTelephone(),
            'email' => $fournisseur->getEmail(),
            'adresse' => $fournisseur->getAdresse(),
        ];
    }
}