<?php

namespace App\Controller;

use App\Dto\UserInput;
use App\Entity\User;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/users', format: 'json')]
final class UserController extends AbstractController
{
    public function __construct(
        private UserRepository $users,
        private EntityManagerInterface $em,
        private UserPasswordHasherInterface $hasher,
    ) {
    }

    #[Route('/me', methods: ['GET'])]
    #[IsGranted('ROLE_USER')]
    public function me(#[CurrentUser] User $user): JsonResponse
    {
        return $this->json($this->toArray($user));
    }

    #[Route('', methods: ['GET'])]
    #[IsGranted('ROLE_ADMIN')]
    public function index(): JsonResponse
    {
        return $this->json(array_map($this->toArray(...), $this->users->findBy([], ['nom' => 'ASC'])));
    }

    #[Route('', methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function create(#[MapRequestPayload(acceptFormat: 'json')] UserInput $input): JsonResponse
    {
        if (!$input->password) {
            return $this->json(['message' => 'Mot de passe obligatoire.'], 422);
        }

        return $this->save(new User(), $input, 201);
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['GET'])]
    #[IsGranted('ROLE_ADMIN')]
    public function show(User $user): JsonResponse
    {
        return $this->json($this->toArray($user));
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['PUT'])]
    #[IsGranted('ROLE_ADMIN')]
    public function update(
        User $user,
        #[MapRequestPayload(acceptFormat: 'json')] UserInput $input,
        #[CurrentUser] User $current,
    ): JsonResponse {
        if ($user === $current && !in_array('ROLE_ADMIN', $input->roles, true)) {
            return $this->json(['message' => 'Vous ne pouvez pas retirer votre rôle admin.'], 409);
        }

        return $this->save($user, $input, 200);
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    #[IsGranted('ROLE_ADMIN')]
    public function delete(User $user, #[CurrentUser] User $current): JsonResponse
    {
        if ($user === $current) {
            return $this->json(['message' => 'Vous ne pouvez pas supprimer votre compte.'], 409);
        }

        // Conserver l'historique des mouvements de stock
        if (!$user->getMouvementStocks()->isEmpty()) {
            return $this->json(['message' => 'Cet utilisateur a des mouvements de stock.'], 409);
        }

        $this->em->remove($user);
        $this->em->flush();

        return new JsonResponse(null, 204);
    }

    private function save(User $user, UserInput $input, int $status): JsonResponse
    {
        $existing = $this->users->findOneBy(['email' => $input->email]);
        if ($existing && $existing !== $user) {
            return $this->json(['message' => 'Email déjà utilisé.'], 409);
        }

        $user->setEmail($input->email)->setNom($input->nom)->setRoles($input->roles);

        if ($input->password) {
            $user->setPassword($this->hasher->hashPassword($user, $input->password));
        }

        $this->em->persist($user);
        $this->em->flush();

        return $this->json($this->toArray($user), $status);
    }

    // Ne jamais renvoyer le mot de passe
    private function toArray(User $user): array
    {
        return [
            'id' => $user->getId(),
            'email' => $user->getEmail(),
            'nom' => $user->getNom(),
            'roles' => array_values($user->getRoles()),
        ];
    }
}