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

final class AuthController extends AbstractController
{
    #[Route('/api/login', name: 'api_login', methods: ['POST'])]
    public function login(#[CurrentUser] ?User $user): JsonResponse
    {
        if (!$user) {
            return $this->json(['message' => 'Identifiants manquants.'], 401);
        }

        return $this->json(['id' => $user->getId(), 'nom' => $user->getNom(), 'roles' => $user->getRoles()]);
    }

    #[Route('/api/register', methods: ['POST'], format: 'json')]
    public function register(
        #[MapRequestPayload(acceptFormat: 'json')] UserInput $input,
        UserRepository $users,
        UserPasswordHasherInterface $hasher,
        EntityManagerInterface $em,
    ): JsonResponse {
        if (!$input->password) {
            return $this->json(['message' => 'Mot de passe obligatoire.'], 422);
        }
        if ($users->findOneBy(['email' => $input->email])) {
            return $this->json(['message' => 'Email déjà utilisé.'], 409);
        }

        // Les rôles envoyés par le client sont volontairement ignorés
        $user = (new User())->setEmail($input->email)->setNom($input->nom);
        $user->setPassword($hasher->hashPassword($user, $input->password));
        $em->persist($user);
        $em->flush();

        return $this->json(['id' => $user->getId()], 201);
    }
}