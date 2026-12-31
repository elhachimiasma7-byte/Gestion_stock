<?php

namespace App\Controller;

use App\Dto\CategorieInput;
use App\Entity\Categorie;
use App\Repository\CategorieRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/categories', format: 'json')]
#[IsGranted('ROLE_USER')]
final class CategorieController extends AbstractController
{
    public function __construct(private EntityManagerInterface $em)
    {
    }

    #[Route('', methods: ['GET'])]
    public function index(CategorieRepository $repository): JsonResponse
    {
        return $this->json(array_map($this->toArray(...), $repository->findBy([], ['nom' => 'ASC'])));
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['GET'])]
    public function show(Categorie $categorie): JsonResponse
    {
        return $this->json($this->toArray($categorie));
    }

    #[Route('', methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function create(#[MapRequestPayload(acceptFormat: 'json')] CategorieInput $input): JsonResponse
    {
        return $this->save(new Categorie(), $input, 201);
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['PUT'])]
    #[IsGranted('ROLE_ADMIN')]
    public function update(Categorie $categorie, #[MapRequestPayload(acceptFormat: 'json')] CategorieInput $input): JsonResponse
    {
        return $this->save($categorie, $input, 200);
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    #[IsGranted('ROLE_ADMIN')]
    public function delete(Categorie $categorie): JsonResponse
    {
        if (!$categorie->getProduits()->isEmpty()) {
            return $this->json(['message' => 'Cette catégorie contient des produits.'], 409);
        }

        $this->em->remove($categorie);
        $this->em->flush();

        return new JsonResponse(null, 204);
    }

    private function save(Categorie $categorie, CategorieInput $input, int $status): JsonResponse
    {
        $categorie
            ->setNom($input->nom)
            ->setDescription($input->description);

        $this->em->persist($categorie);
        $this->em->flush();

        return $this->json($this->toArray($categorie), $status);
    }

    private function toArray(Categorie $categorie): array
    {
        return [
            'id' => $categorie->getId(),
            'nom' => $categorie->getNom(),
            'description' => $categorie->getDescription(),
        ];
    }
}